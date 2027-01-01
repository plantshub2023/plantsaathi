import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getZone } from '../data/zones.js'
import { searchCities } from '../data/indianCities.js'
import { INDIA_ANCHORS } from '../data/indiaAnchors.js'
import { PLANTS } from '../data/plants.js'
import { useStorage } from '../hooks/useStorage.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'

export default function Onboarding() {
  const { t } = useT()
  usePageTitle(t('onboarding.pageTitle'))
  const location = useLocation()
  const [step, setStep]                   = useState(location.state?.startStep ?? 1)
  const [name, setName]                   = useState('')
  const [citySearch, setCitySearch]       = useState('')
  const [city, setCity]                   = useState('')
  const [zone, setZone]                   = useState(null)   // [code, name, peakTemp]
  const [showDropdown, setShowDropdown]   = useState(false)
  const [selectedPlants, setSelectedPlants] = useState([])
  const [inputFocused, setInputFocused]   = useState(false)
  const [locationLoading,   setLocationLoading]   = useState(false)
  const [locationError,     setLocationError]     = useState('')
  const [detectedPlace,     setDetectedPlace]     = useState('')
  const [locationConfirmed, setLocationConfirmed] = useState(false)
  const [showManualInput,   setShowManualInput]   = useState(true)
  const [detectedLat,       setDetectedLat]       = useState(null)
  const [detectedLon,       setDetectedLon]       = useState(null)
  // GPS-detection in-flight result, awaiting user confirmation.
  // Shape: { placeName, displayName, district, state, lat, lon, zoneInfo }
  // where zoneInfo is the object returned by assignZoneByCoords
  // (with .zone/.zoneName/.peakTemp/.anchorName/.anchorDistanceKm).
  // Nothing gets written to user state or localStorage until the user
  // taps "Haan, yahi hai" — fixes the previous behaviour of caching
  // wrong place names into customLocations on every GPS attempt.
  const [pendingLocation,   setPendingLocation]   = useState(null)

  const navigate    = useNavigate()
  const { saveUser, getUser, getPlants, addPlant } = useStorage()

  // Auto-trigger geolocation when arriving from Profile's "Update
  // location" button (location.state.autoDetect === true). Ref-guarded
  // so React 18 StrictMode's double-mount doesn't fire it twice.
  const autoDetectFiredRef = useRef(false)
  useEffect(() => {
    if (location.state?.autoDetect && !autoDetectFiredRef.current) {
      autoDetectFiredRef.current = true
      detectLocation()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ─── City autocomplete ──────────────────────────────────────────────────────
  // Suggestions come from the 418-entry indianCities catalogue. Each match
  // is a { name, zone, zoneName, maxTemp } object. Picking one fills the
  // user's zone automatically; if nothing matches the typed query the user
  // can fall back to GPS or save a custom (zone-less) city.

  const suggestions = citySearch.length > 0 ? searchCities(citySearch, 10) : []
  const noMatches   = citySearch.trim().length > 0 && suggestions.length === 0

  function handleCitySelect(match) {
    // match = { name, zone, zoneName, maxTemp: '≤48°C' }
    const peakMatch = match.maxTemp.match(/\d+/)
    const peakTemp  = peakMatch ? parseInt(peakMatch[0], 10) : null
    setCity(match.name)
    setCitySearch(match.name)
    setZone([match.zone, match.zoneName, peakTemp])
    setShowDropdown(false)
  }

  // Save the typed string as the user's city without any zone assignment —
  // they opt out of climate-tailored care tips in exchange for using a name
  // not in the catalogue.
  function handleCustomCity() {
    const trimmed = citySearch.trim()
    if (!trimmed) return
    setCity(trimmed)
    setZone(null)
    setShowDropdown(false)
  }

  // ─── Plants ─────────────────────────────────────────────────────────────────

  function togglePlant(id) {
    setSelectedPlants(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  // ─── Complete ────────────────────────────────────────────────────────────────

  function handleComplete(skipPlants = false) {
    // Merge with existing user so returning users (Edit Location /
    // Update Location flows) don't get their name + joinedDate wiped.
    const existing = getUser() || {}
    const chosenIds = skipPlants ? [] : selectedPlants
    saveUser({
      ...existing,
      name:       name || existing.name || '',
      city,
      zone:       zone ? zone[0] : null,
      zoneName:   zone ? zone[1] : null,
      plants:     chosenIds,
      lat:        detectedLat ?? existing.lat ?? null,
      lon:        detectedLon ?? existing.lon ?? null,
      joinedDate: existing.joinedDate || new Date().toISOString(),
    })

    // Persist Step-3 selected plants into the user's real garden so they
    // don't land on an empty garden after picking plants during onboarding.
    if (chosenIds.length > 0) {
      const existingNames = new Set(getPlants().map(p => (p.name || '').toLowerCase()))
      for (const pid of chosenIds) {
        const preset = PLANTS.find(p => p.id === pid)
        if (!preset || existingNames.has(preset.name.toLowerCase())) continue
        addPlant({
          name:      preset.name,
          emoji:     preset.emoji,
          waterDays: preset.waterDays,
          category:  preset.category,
          notes:     '',
          photo:     null,
        })
        existingNames.add(preset.name.toLowerCase())
      }
    }

    navigate(location.state?.startStep === 2 && existing.name ? '/profile' : '/garden')
  }

  // ─── Location detection ──────────────────────────────────────────────────────

  async function detectLocation() {
    setLocationLoading(true)
    setLocationError('')
    setPendingLocation(null)

    if (!navigator.geolocation) {
      setLocationError(t('onboarding.errors.notSupported'))
      setLocationLoading(false)
      return
    }

    // Kick off the IP-based fallback in parallel with GPS so it's
    // likely already resolved by the time getCurrentPosition returns
    // (GPS / WiFi-DB lookup typically takes 5-10s; ipapi.co ~1-2s).
    // The IP signal exists purely to catch cases where the OS-level
    // WiFi-MAC geolocation cache returns coords far from reality —
    // most common on desktop in India where router MACs are sparse
    // in Google's database. If GPS and IP disagree by >20 km we
    // surface the IP option as an alternative the user can swap to.
    const ipPromise = fetchIpFallback()

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords

          const gpsResolved = await resolveCoords(latitude, longitude)
          if (!gpsResolved) {
            setLocationError(t('onboarding.errors.gpsFailed'))
            setShowManualInput(true)
            setLocationLoading(false)
            return
          }

          // Cross-check against IP-based geolocation. Two outcomes:
          //   1. IP traces to India and differs from GPS by >5 km →
          //      build a swappable alternative pendingLocation.
          //   2. IP traces outside India (likely VPN/proxy/datacenter
          //      egress) OR agrees with GPS → no alternative, but
          //      record a diagnostic so the UI can explain to the
          //      user why no second signal is being offered.
          let alternative   = null
          let ipDiagnostic  = null
          try {
            const ipResult = await ipPromise
            if (ipResult) {
              const dist = Math.round(haversineKm(latitude, longitude, ipResult.lat, ipResult.lon))
              if (import.meta.env.DEV) {
                console.log('[location] GPS:', latitude.toFixed(4), longitude.toFixed(4),
                  ' | IP:', ipResult.lat.toFixed(4), ipResult.lon.toFixed(4),
                  ' | country:', ipResult.countryCode,
                  ' | distance:', dist, 'km')
              }
              if (ipResult.countryCode === 'IN' && dist > 5) {
                const ipResolved = await resolveCoords(ipResult.lat, ipResult.lon, ipResult.city)
                if (ipResolved) {
                  alternative = {
                    ...ipResolved,
                    source:              'ip',
                    distanceFromOtherKm: dist,
                  }
                }
              } else {
                ipDiagnostic = {
                  countryCode: ipResult.countryCode,
                  countryName: ipResult.countryName,
                  city:        ipResult.city,
                  distanceKm:  dist,
                  agreed:      ipResult.countryCode === 'IN' && dist <= 5,
                }
              }
            }
          } catch {
            // IP path failed — no diagnostic, no alternative
          }

          setPendingLocation({
            ...gpsResolved,
            source:       'gps',
            alternative,
            ipDiagnostic,
          })

        } catch (err) {
          setLocationError(t('onboarding.errors.detectFailed'))
        }
        setLocationLoading(false)
      },
      () => {
        setLocationError(t('onboarding.errors.accessDenied'))
        setLocationLoading(false)
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
  }

  // IP-based geolocation fallback. Returns { lat, lon, city,
  // countryCode, countryName } or null when the fetch fails.
  // Used as a sanity check against browser GPS — when GPS comes back
  // wildly off (typical on desktop in India where WiFi-MAC coverage
  // is sparse), the IP signal usually resolves to at least the right
  // ISP region.
  //
  // Note: returns the raw result regardless of country. The caller
  // decides whether to surface it as a usable alternative (only when
  // it's in India) or as an explanatory chip (e.g. "IP traces to
  // Singapore — likely VPN").
  async function fetchIpFallback() {
    try {
      const ctrl  = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 5000)
      const res   = await fetch('https://ipapi.co/json/', { signal: ctrl.signal })
      clearTimeout(timer)
      if (!res.ok) return null
      const data = await res.json()
      if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') return null
      return {
        lat:         data.latitude,
        lon:         data.longitude,
        city:        data.city || null,
        countryCode: data.country_code || null,
        countryName: data.country_name || null,
      }
    } catch {
      return null
    }
  }

  // Reverse-geocode via Google Maps Geocoding API. The API key is
  // kept server-side in public_html/api/geocode.php on Hostinger —
  // browser only calls our same-origin proxy, never Google directly.
  //
  // Why Google: OpenStreetMap (Nominatim) has sparse data for small
  // Indian places — for many rural / peri-urban coords Nominatim
  // falls back to the nearest known place which can be the district
  // seat 20-30 km away from the actual location. Google has the
  // densest place-name data for India of any commercially available
  // geocoder; it returns the actual suburb / village name for
  // virtually every Indian coordinate.
  //
  // Free tier: 10,000 requests/month, then ~$5 / 1000 requests.
  // For PlantSaathi at any realistic scale, free tier covers
  // everything.
  //
  // API status handling: returns null on any non-OK status (ZERO_RESULTS,
  // OVER_QUERY_LIMIT, REQUEST_DENIED, proxy 502, etc.) so the
  // Nominatim fallback takes over transparently. Errors logged in dev
  // mode only.
  async function geocodeReverseGoogle(lat, lon) {
    try {
      const ctrl  = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 8000)
      const res   = await fetch(
        `/api/geocode.php?lat=${lat}&lon=${lon}`,
        { signal: ctrl.signal }
      )
      clearTimeout(timer)
      if (!res.ok) return null
      const data = await res.json()
      if (data.status !== 'OK') {
        if (import.meta.env.DEV) {
          console.warn('[location] Google Geocoding:', data.status, data.error_message || '')
        }
        return null
      }
      const result = data.results?.[0]
      if (!result) return null

      // Google returns address_components as a list of objects, each
      // tagged with one or more `types`. Pull out the components we
      // care about by type. India-specific notes:
      //   • locality              = city / town / village proper
      //   • sublocality_level_1   = suburb within a city
      //   • administrative_area_level_3 = tehsil / sub-district
      //   • administrative_area_level_2 = district
      //   • administrative_area_level_1 = state
      const comps = result.address_components || []
      const byType = (type) => comps.find(c => c.types?.includes(type))?.long_name || null

      const placeName =
        byType('locality') ||
        byType('sublocality_level_1') ||
        byType('sublocality_level_2') ||
        byType('sublocality') ||
        byType('administrative_area_level_3') ||
        byType('administrative_area_level_4') ||
        null
      if (!placeName) return null

      const district    = byType('administrative_area_level_2') || null
      const state       = byType('administrative_area_level_1') || null
      // Google's formatted_address is a nicely composed full string.
      const displayName = result.formatted_address || null

      if (import.meta.env.DEV) {
        console.log('[location] Google:', placeName, '|', displayName)
      }
      return { placeName, district, state, displayName }
    } catch {
      return null
    }
  }

  // Reverse-geocode via Nominatim (free OSM endpoint, no key).
  // Same return shape as the OpenCage helper. Used as fallback when
  // VITE_OPENCAGE_API_KEY isn't set or the OpenCage call fails.
  async function geocodeReverseNominatim(lat, lon) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=12&addressdetails=1&countrycodes=in&accept-language=en`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const data = await res.json()
      const addr = data.address || {}
      const placeName =
        addr.city || addr.town || addr.city_district ||
        addr.suburb || addr.neighbourhood ||
        addr.village || addr.hamlet || null
      const district = addr.county || addr.state_district || null
      const state    = addr.state  || null
      const parts    = [placeName]
      if (district && district !== placeName) parts.push(district)
      if (state && state !== placeName && state !== district) parts.push(state)
      const displayName = parts.filter(Boolean).join(', ') || null
      return { placeName, district, state, displayName }
    } catch {
      return null
    }
  }

  // Try Google first (best India data), Nominatim second (free
  // fallback when Google key is absent, quota exhausted, or the
  // call fails). Either can return null on failure; caller handles.
  async function reverseGeocode(lat, lon) {
    const g = await geocodeReverseGoogle(lat, lon)
    if (g?.placeName) return g
    return await geocodeReverseNominatim(lat, lon)
  }

  // Wraps the anchor + reverse-geocode + zone-resolution pipeline so
  // we can run it on either GPS or IP coords without duplicating
  // logic. Returns the same shape as the GPS path's pendingLocation
  // entry (without the source/alternative fields, which the caller
  // adds).
  async function resolveCoords(lat, lon, hintCity = null) {
    const anchorMatch = assignZoneByCoords(lat, lon)
    if (!anchorMatch) return null

    const geocoded    = await reverseGeocode(lat, lon)
    const placeName   = geocoded?.placeName
                     || hintCity
                     || `Near ${lat.toFixed(2)}°N ${lon.toFixed(2)}°E`
    const displayName = geocoded?.displayName || placeName
    const district    = geocoded?.district || null
    const state       = geocoded?.state || null

    const zoneTuple = getZone(placeName)
    const zoneInfo  = zoneTuple
      ? {
          zone:             zoneTuple[0],
          zoneName:         zoneTuple[1],
          peakTemp:         zoneTuple[2],
          anchorName:       anchorMatch.anchorName,
          anchorDistanceKm: anchorMatch.anchorDistanceKm,
        }
      : anchorMatch

    return {
      placeName,
      displayName,
      district,
      state,
      lat,
      lon,
      zoneInfo,
    }
  }

  // Great-circle distance in km between two lat/lon points.
  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }

  // Nearest-anchor climate-zone lookup. Replaces the old rectangle-
  // overlap algorithm (had unreachable Z12, mislabelled all of the
  // Indo-Gangetic plain as Z16, put Hyderabad in coastal Z14, etc).
  //
  // Returns:
  //   { zone, zoneName, peakTemp, anchorName, anchorDistanceKm }
  //   or null when the nearest anchor is >300 km away (treat as
  //   outside India — ask the user to pick a city manually).
  function assignZoneByCoords(lat, lon) {
    let nearest = null
    let minDist = Infinity
    for (const anchor of INDIA_ANCHORS) {
      const d = haversineKm(lat, lon, anchor.lat, anchor.lng)
      if (d < minDist) {
        minDist = d
        nearest = anchor
      }
    }
    if (!nearest || minDist > 300) return null
    return {
      zone:             nearest.zone,
      zoneName:         nearest.zoneName,
      peakTemp:         nearest.peakTemp,
      anchorName:       nearest.name,
      anchorDistanceKm: Math.round(minDist),
    }
  }

  // Persists a user-confirmed GPS detection as a "custom location" so
  // that next time getZone() sees the same placeName it can resolve
  // back to the same zone without re-running geolocation.
  //
  // zoneInfo is the object returned by assignZoneByCoords (or one
  // synthesised from a ZONES match in detectLocation) — never the
  // legacy [code, name, peakTemp] tuple.
  //
  // The storage key bumped to `customLocations_v2` in May 2026 to
  // auto-invalidate the wrong place-name labels cached by previous
  // releases of the GPS pipeline (which over-prioritised hyperlocal
  // labels and saved them straight to localStorage without user
  // confirmation). v2 entries get the anchor metadata stored too,
  // so a future UI can show "this was matched against Lucknow,
  // 25 km away" if the user wants to verify.
  function saveCustomLocation(placeName, displayName, lat, lon, zoneInfo) {
    const stored = JSON.parse(
      localStorage.getItem('customLocations_v2') || '{}'
    )
    stored[placeName] = {
      zone:             zoneInfo.zone,
      zoneName:         zoneInfo.zoneName,
      peakTemp:         zoneInfo.peakTemp,
      displayName,
      lat,
      lon,
      anchorName:       zoneInfo.anchorName,
      anchorDistanceKm: zoneInfo.anchorDistanceKm,
      addedDate:        new Date().toISOString(),
    }
    localStorage.setItem('customLocations_v2', JSON.stringify(stored))
  }

  // ─── Confirmation-modal actions ──────────────────────────────────────────────

  // User tapped "Haan, yahi hai" on the GPS confirmation card. This is
  // the only path that writes to user state / customLocations_v2.
  function confirmPendingLocation() {
    if (!pendingLocation) return
    const { placeName, displayName, lat, lon, zoneInfo } = pendingLocation

    // Persist as a custom location only when there's no exact ZONES
    // entry for the name — built-in cities don't need a duplicate.
    if (!getZone(placeName)) {
      saveCustomLocation(placeName, displayName, lat, lon, zoneInfo)
    }

    setCity(placeName)
    setCitySearch(placeName)
    setZone([zoneInfo.zone, zoneInfo.zoneName, zoneInfo.peakTemp])
    setDetectedLat(lat)
    setDetectedLon(lon)
    setDetectedPlace(displayName)
    setLocationConfirmed(true)
    setShowManualInput(false)
    setPendingLocation(null)

    // When the user came from Profile → "Update location" (autoDetect
    // mode) AND they already exist, the rest of onboarding (step 3
    // plant-picker) is irrelevant — just merge the new location into
    // their stored user and bounce back to Profile.
    const existing = getUser()
    if (location.state?.autoDetect && existing?.name) {
      saveUser({
        ...existing,
        city:     placeName,
        zone:     zoneInfo.zone,
        zoneName: zoneInfo.zoneName,
        lat,
        lon,
      })
      navigate('/profile')
    }
  }

  // "Manually choose karna hai" → discard the GPS result, open the
  // city autocomplete.
  function manuallyChooseLocation() {
    setPendingLocation(null)
    setShowManualInput(true)
    setCitySearch('')
    setCity('')
    setZone(null)
    setLocationConfirmed(false)
    setDetectedPlace('')
  }

  // "GPS phir se try karein" → discard the current GPS result and
  // re-run geolocation.
  function retryGpsLocation() {
    setPendingLocation(null)
    detectLocation()
  }

  // "Use X instead" inside the disagreement warning — swap the
  // current primary with its alternative so the card re-renders
  // against the other coords. The previous primary becomes the new
  // alternative, so the user can toggle back if they change their
  // mind.
  function swapToAlternative() {
    if (!pendingLocation?.alternative) return
    const { alternative, ...currentPrimary } = pendingLocation
    setPendingLocation({
      ...alternative,
      alternative: { ...currentPrimary, alternative: null },
    })
  }

  // ─── Shared style tokens ─────────────────────────────────────────────────────

  const page = {
    height: '100svh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    background: 'var(--cream)',
    color: 'var(--text)',
    fontFamily: 'var(--font-body)',
  }

  const scrollArea = {
    flex: 1,
    overflowY: 'auto',
    padding: '52px 24px 8px',
    WebkitOverflowScrolling: 'touch',
  }

  const footer = {
    padding: '16px 24px 36px',
    background: 'var(--cream)',
    borderTop: '1px solid var(--border)',
    flexShrink: 0,
  }

  const h1 = {
    fontFamily: 'var(--font-display)',
    fontWeight: 500,
    fontSize: '28px',
    lineHeight: 1.25,
    color: 'var(--text)',
    margin: '0 0 12px',
  }

  const muted = {
    fontSize: '15px',
    color: 'var(--muted)',
    lineHeight: 1.55,
    margin: '0 0 36px',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 500,
    color: 'var(--muted)',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
  }

  function inputStyle(focused) {
    return {
      width: '100%',
      padding: '14px 16px',
      fontSize: '16px',
      fontFamily: 'var(--font-body)',
      color: 'var(--text)',
      background: '#fff',
      border: `1.5px solid ${focused ? 'var(--green)' : 'var(--border)'}`,
      borderRadius: '12px',
      outline: 'none',
      boxSizing: 'border-box',
      transition: 'border-color 0.2s',
    }
  }

  const btnPrimary = {
    flex: 1,
    padding: '16px',
    fontSize: '16px',
    fontWeight: 500,
    fontFamily: 'var(--font-body)',
    color: '#fff',
    background: 'var(--green)',
    border: 'none',
    borderRadius: 'var(--radius)',
    cursor: 'pointer',
  }

  const btnOutline = {
    flex: 1,
    padding: '16px',
    fontSize: '16px',
    fontWeight: 500,
    fontFamily: 'var(--font-body)',
    color: 'var(--muted)',
    background: 'transparent',
    border: '1.5px solid var(--border)',
    borderRadius: 'var(--radius)',
    cursor: 'pointer',
  }

  const btnDisabled = { opacity: 0.35, cursor: 'not-allowed' }

  // ─── Progress dots ───────────────────────────────────────────────────────────

  const progressDots = (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '20px',
    }}>
      {[1, 2, 3].map(n => (
        <div
          key={n}
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: n === step ? 'var(--green)' : 'var(--border)',
            transform: n === step ? 'scale(1.3)' : 'scale(1)',
            transition: 'all 0.25s ease',
          }}
        />
      ))}
    </div>
  )

  // ─── Step 1 — Name ───────────────────────────────────────────────────────────

  if (step === 1) return (
    <div style={page}>
      <div style={scrollArea}>

        {/* Brand mark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '48px' }}>
          <span style={{ fontSize: '22px' }}>🌱</span>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 500,
            fontSize: '16px',
            color: 'var(--green)',
          }}>
            PlantSaathi
          </span>
        </div>

        <h1 style={{ ...h1, fontSize: '32px', marginBottom: '16px' }}>
          {t('onboarding.step1.heading')}
        </h1>
        <p style={muted}>
          {t('onboarding.step1.subtitle')}
        </p>

        <label style={labelStyle}>{t('onboarding.step1.nameLabel')}</label>
        <input
          style={inputStyle(inputFocused)}
          type="text"
          placeholder={t('onboarding.step1.namePlaceholder')}
          value={name}
          onChange={e => setName(e.target.value)}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          autoFocus
        />

      </div>

      <div style={footer}>
        <div style={{ display: 'flex' }}>
          <button
            style={{
              ...btnPrimary,
              ...(name.trim() === '' ? btnDisabled : {}),
            }}
            disabled={name.trim() === ''}
            onClick={() => setStep(2)}
          >
            {t('onboarding.next')}
          </button>
        </div>
        <div style={{ textAlign: 'center', marginTop: '14px' }}>
          <button
            type="button"
            onClick={() => navigate('/login')}
            style={{ background: 'none', border: 'none', color: 'var(--green-dark)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
          >
            Already have an account? Sign in →
          </button>
        </div>
        {progressDots}
      </div>
    </div>
  )

  // ─── Step 2 — City ───────────────────────────────────────────────────────────

  if (step === 2) return (
    <div style={page}>
      <div style={scrollArea}>

        {location.state?.startStep !== 2 && (
          <button
            type="button"
            onClick={() => setStep(1)}
            style={{ background: 'none', border: 'none', padding: '0 0 12px', color: 'var(--muted)', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
          >
            ← Back
          </button>
        )}

        <h1 style={h1}>{t('onboarding.step2.heading')}</h1>
        <p style={muted}>{t('onboarding.step2.subtitle')}</p>

        {/* Manual city search — shown when no GPS detection in flight */}
        {showManualInput && !pendingLocation && (
          <>
            <label style={labelStyle}>{t('onboarding.step2.cityLabel')}</label>
            <div style={{ position: 'relative' }}>
              <input
                style={{
                  ...inputStyle(inputFocused),
                  borderRadius: (showDropdown && (suggestions.length > 0 || noMatches))
                    ? '12px 12px 0 0'
                    : '12px',
                }}
                type="text"
                placeholder={t('onboarding.step2.cityPlaceholder')}
                value={citySearch}
                onChange={e => {
                  setCitySearch(e.target.value)
                  setCity('')
                  setZone(null)
                  setShowDropdown(true)
                }}
                onFocus={() => { setInputFocused(true); setShowDropdown(true) }}
                onBlur={() => {
                  setInputFocused(false)
                  setTimeout(() => setShowDropdown(false), 150)
                }}
                autoFocus
              />

              {showDropdown && suggestions.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: '#fff',
                  border: '1.5px solid var(--green)',
                  borderTop: 'none',
                  borderRadius: '0 0 12px 12px',
                  zIndex: 20,
                  maxHeight: '320px',
                  overflowY: 'auto',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                }}>
                  {suggestions.map((c, i) => (
                    <div
                      key={c.name}
                      onMouseDown={e => { e.preventDefault(); handleCitySelect(c) }}
                      style={{
                        padding:      '12px 16px',
                        cursor:       'pointer',
                        color:        'var(--text)',
                        borderBottom: i < suggestions.length - 1
                          ? '1px solid var(--border)'
                          : 'none',
                      }}
                    >
                      <div style={{ fontSize: '15px', fontWeight: 500 }}>
                        {c.name}
                      </div>
                      <div style={{
                        fontSize:  '12px',
                        color:     'var(--muted)',
                        marginTop: '2px',
                      }}>
                        {c.zone} · {c.zoneName} ({c.maxTemp})
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {showDropdown && noMatches && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: '#fff',
                  border: '1.5px solid var(--green)',
                  borderTop: 'none',
                  borderRadius: '0 0 12px 12px',
                  zIndex: 20,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                }}>
                  <div style={{
                    padding:    '10px 16px',
                    fontSize:   '12px',
                    color:      'var(--muted)',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    {t('onboarding.step2.noMatches')}
                  </div>
                  <div
                    onMouseDown={e => { e.preventDefault(); detectLocation() }}
                    style={{
                      padding:      '13px 16px',
                      fontSize:     '14px',
                      fontWeight:   500,
                      cursor:       'pointer',
                      color:        'var(--green)',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {t('onboarding.step2.useGps')}
                  </div>
                  <div
                    onMouseDown={e => { e.preventDefault(); handleCustomCity() }}
                    style={{
                      padding:  '13px 16px',
                      fontSize: '14px',
                      fontWeight: 500,
                      cursor:   'pointer',
                      color:    'var(--text)',
                    }}
                  >
                    {t('onboarding.step2.addCustom', { name: citySearch.trim() })}
                    <div style={{
                      fontSize:  '11px',
                      color:     'var(--muted)',
                      marginTop: '2px',
                      fontWeight: 400,
                    }}>
                      {t('onboarding.step2.addCustomHint')}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Use my location button */}
            <button
              onClick={detectLocation}
              disabled={locationLoading}
              style={{
                width:          '100%',
                padding:        '12px',
                marginTop:      '10px',
                background:     'white',
                border:         '1.5px solid var(--green)',
                borderRadius:   '12px',
                color:          'var(--green)',
                fontSize:       '14px',
                fontWeight:     500,
                cursor:         locationLoading ? 'not-allowed' : 'pointer',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                gap:            '8px',
                fontFamily:     'var(--font-body)',
              }}
            >
              {locationLoading ? t('onboarding.step2.detecting') : t('onboarding.step2.useMyLocation')}
            </button>
          </>
        )}

        {/* GPS error */}
        {locationError && (
          <div style={{
            marginTop:    '8px',
            padding:      '10px 12px',
            background:   '#FCEBEB',
            borderRadius: '8px',
            fontSize:     '13px',
            color:        '#E24B4A',
          }}>
            {locationError}
          </div>
        )}

        {/* GPS confirmation card — shown only while pendingLocation is
            set. Nothing is committed to state or localStorage until the
            user taps "Haan, yahi hai". */}
        {pendingLocation && (
          <div style={{
            background:   '#fff',
            border:       '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding:      '18px 18px 16px',
            marginTop:    '10px',
            boxShadow:    '0 4px 16px rgba(0,0,0,0.05)',
          }}>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px', fontWeight: 500 }}>
              {t('onboarding.location.detectedLabel')}
            </div>

            {/* Place name — editable. Nominatim/OSM has sparse data
                for small Indian places, so the auto-detected name
                can be 20-30 km off even when the pin is exact. Letting
                the user rename means: pin coords stay accurate (used
                for zone), but the label reflects what they actually
                call their place. Click to edit, blur to commit. */}
            <input
              type="text"
              value={pendingLocation.placeName}
              onChange={(e) => setPendingLocation(p => ({ ...p, placeName: e.target.value }))}
              placeholder={t('onboarding.location.areaPlaceholder')}
              style={{
                fontFamily:   'var(--font-display)',
                fontWeight:   500,
                fontSize:     '22px',
                color:        'var(--text)',
                lineHeight:   1.25,
                marginBottom: '4px',
                width:        '100%',
                background:   'transparent',
                border:       'none',
                borderBottom: '1.5px dashed var(--border)',
                padding:      '2px 0',
                outline:      'none',
                boxSizing:    'border-box',
              }}
              onFocus={(e) => {
                e.target.style.borderBottomColor = 'var(--green)'
                e.target.style.borderBottomStyle = 'solid'
              }}
              onBlur={(e) => {
                e.target.style.borderBottomColor = 'var(--border)'
                e.target.style.borderBottomStyle = 'dashed'
                // Trim + restore to original if user blanked it out
                setPendingLocation(p => {
                  const trimmed = (p.placeName || '').trim()
                  return { ...p, placeName: trimmed || t('onboarding.location.fallbackName') }
                })
              }}
            />
            <div style={{
              fontSize:     '11px',
              color:        'var(--muted)',
              marginBottom: '8px',
              fontStyle:    'italic',
            }}>
              {t('onboarding.location.renameHint')}
            </div>

            {/* District + state — smaller */}
            {(pendingLocation.district || pendingLocation.state) && (
              <div style={{
                fontSize:     '13px',
                color:        'var(--muted)',
                marginBottom: '10px',
                lineHeight:   1.4,
              }}>
                {[pendingLocation.district, pendingLocation.state]
                  .filter(Boolean)
                  .filter(s => s !== pendingLocation.placeName)
                  .join(', ')}
              </div>
            )}

            {/* Lat / lon — mono, tiny */}
            <div style={{
              fontFamily:   'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
              fontSize:     '11px',
              color:        'var(--muted)',
              marginBottom: '12px',
              opacity:      0.85,
            }}>
              {pendingLocation.lat.toFixed(4)}°N, {pendingLocation.lon.toFixed(4)}°E
            </div>

            {/* Zone badge + source chip side-by-side. The source chip
                tells the user which signal this card is currently
                showing (GPS vs IP). Only meaningful when there's an
                alternative — otherwise it's just clutter. */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
              <div style={{
                display:      'inline-flex',
                alignItems:   'center',
                gap:          '6px',
                background:   'var(--green-light)',
                color:        'var(--green-dark)',
                fontSize:     '12px',
                fontWeight:   500,
                padding:      '5px 11px',
                borderRadius: '99px',
              }}>
                <span>🌍</span>
                <span>{pendingLocation.zoneInfo.zone} · {pendingLocation.zoneInfo.zoneName}</span>
              </div>
              {/* Source chip — shows when an IP alternative exists,
                  so the user knows which signal the card is currently
                  displaying (GPS vs swapped-to-IP). Skipped when GPS
                  is the sole signal and there's nothing to compare. */}
              {pendingLocation.alternative && (
                <div style={{
                  display:      'inline-flex',
                  alignItems:   'center',
                  gap:          '4px',
                  background:   '#EFF6FF',
                  color:        '#1E40AF',
                  fontSize:     '11px',
                  fontWeight:   500,
                  padding:      '4px 9px',
                  borderRadius: '99px',
                }}>
                  {t('onboarding.location.viaSignal', { signal: pendingLocation.source === 'gps' ? t('onboarding.location.signalGps') : t('onboarding.location.signalIp') })}
                </div>
              )}
            </div>

            {/* IP-check diagnostic — shown when we tried IP but didn't
                build an alternative. Tells the user WHY no second
                signal is appearing (most common reason: their IP
                traces to a non-India location because of VPN or ISP
                routing, so IP geolocation can't help cross-check). */}
            {!pendingLocation.alternative && pendingLocation.ipDiagnostic && (
              <div style={{
                background:   pendingLocation.ipDiagnostic.agreed ? '#ECFDF5' : '#F1F5F9',
                border:       `1px solid ${pendingLocation.ipDiagnostic.agreed ? '#A7F3D0' : '#CBD5E1'}`,
                padding:      '8px 11px',
                borderRadius: '8px',
                marginBottom: '14px',
                fontSize:     '11px',
                lineHeight:   1.45,
                color:        pendingLocation.ipDiagnostic.agreed ? '#065F46' : 'var(--muted)',
              }}>
                {pendingLocation.ipDiagnostic.agreed ? (
                  <>{t('onboarding.location.ipAgreed', { km: pendingLocation.ipDiagnostic.distanceKm })}</>
                ) : pendingLocation.ipDiagnostic.countryCode === 'IN' ? (
                  <>{t('onboarding.location.ipCheck', { city: pendingLocation.ipDiagnostic.city || t('onboarding.location.ipUnknown'), km: pendingLocation.ipDiagnostic.distanceKm })}</>
                ) : (
                  <>
                    {t('onboarding.location.ipUnavailablePrefix')}{' '}
                    <strong>{pendingLocation.ipDiagnostic.countryName || pendingLocation.ipDiagnostic.countryCode}</strong>
                    {' '}{t('onboarding.location.ipUnavailableSuffix')}
                  </>
                )}
              </div>
            )}

            {/* Disagreement warning — only when GPS and IP detections
                differ by enough to be suspicious. Gives the user a one-
                tap escape to the other signal when the WiFi-DB has
                their router mapped to the wrong city. */}
            {pendingLocation.alternative && (
              <div style={{
                background:   '#FEF3C7',
                border:       '1px solid #FBBF24',
                padding:      '10px 12px',
                borderRadius: '10px',
                marginBottom: '14px',
                fontSize:     '12px',
                lineHeight:   1.45,
              }}>
                <div style={{ fontWeight: 600, color: '#92400E', marginBottom: '6px' }}>
                  {t('onboarding.location.disagreeTitle', { km: pendingLocation.alternative.distanceFromOtherKm })}
                </div>
                <div style={{ color: '#78350F', marginBottom: '8px' }}>
                  {t('onboarding.location.disagreeBodyPrefix')}{' '}
                  <strong>{pendingLocation.alternative.placeName}</strong>{' '}
                  {t('onboarding.location.disagreeBodySuffix')}
                </div>
                <button
                  onClick={swapToAlternative}
                  style={{
                    background:    '#fff',
                    color:         '#92400E',
                    border:        '1.5px solid #FBBF24',
                    borderRadius:  '8px',
                    padding:       '8px 12px',
                    fontSize:      '12px',
                    fontWeight:    500,
                    cursor:        'pointer',
                    fontFamily:    'var(--font-body)',
                    width:         '100%',
                  }}
                >
                  {t('onboarding.location.useInstead', { signal: pendingLocation.alternative.source === 'gps' ? t('onboarding.location.signalGps') : t('onboarding.location.signalIpBased'), place: pendingLocation.alternative.placeName })}
                </button>
              </div>
            )}

            {/* Distance warning — only when nearest anchor is far */}
            {pendingLocation.zoneInfo.anchorDistanceKm > 50 && (
              <div style={{
                fontSize:     '12px',
                color:        '#92400E',
                background:   '#FEF3C7',
                padding:      '8px 10px',
                borderRadius: '8px',
                marginBottom: '14px',
                lineHeight:   1.4,
              }}>
                {t('onboarding.location.nearestAnchor', { name: pendingLocation.zoneInfo.anchorName, km: pendingLocation.zoneInfo.anchorDistanceKm })}
              </div>
            )}

            {/* Primary — Haan, yahi hai */}
            <button
              onClick={confirmPendingLocation}
              style={{
                width:        '100%',
                padding:      '13px',
                background:   'var(--green)',
                color:        '#fff',
                border:       'none',
                borderRadius: 'var(--radius)',
                fontSize:     '15px',
                fontWeight:   500,
                cursor:       'pointer',
                fontFamily:   'var(--font-body)',
                marginBottom: '8px',
              }}
            >
              {t('onboarding.location.confirm')}
            </button>

            {/* Secondary — Manually choose karna hai */}
            <button
              onClick={manuallyChooseLocation}
              style={{
                width:        '100%',
                padding:      '12px',
                background:   '#fff',
                color:        'var(--text)',
                border:       '1.5px solid var(--border)',
                borderRadius: 'var(--radius)',
                fontSize:     '14px',
                fontWeight:   500,
                cursor:       'pointer',
                fontFamily:   'var(--font-body)',
                marginBottom: '6px',
              }}
            >
              {t('onboarding.location.chooseManually')}
            </button>

            {/* Tertiary — link-style retry */}
            <button
              onClick={retryGpsLocation}
              disabled={locationLoading}
              style={{
                width:        '100%',
                padding:      '8px',
                background:   'transparent',
                color:        'var(--green)',
                border:       'none',
                fontSize:     '13px',
                fontWeight:   500,
                cursor:       locationLoading ? 'not-allowed' : 'pointer',
                fontFamily:   'var(--font-body)',
                textDecoration: 'underline',
                textDecorationColor: 'transparent',
                opacity:      locationLoading ? 0.5 : 1,
              }}
            >
              {t('onboarding.location.retryGps')}
            </button>
          </div>
        )}


        {/* Zone pill — shown after manual select or after confirmation */}
        {zone && (locationConfirmed || !detectedPlace) && (
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            marginTop: '14px',
            padding: '8px 16px',
            background: 'var(--green-light)',
            color: 'var(--green-dark)',
            borderRadius: '100px',
            fontSize: '13px',
            fontWeight: 500,
          }}>
            <span>🌍</span>
            <span>{zone[0]} · {zone[1]}</span>
            <span style={{ opacity: 0.65 }}>{t('onboarding.location.zoneUpTo', { temp: zone[2] })}</span>
          </div>
        )}

      </div>

      <div style={footer}>
        <div style={{ display: 'flex' }}>
          <button
            style={{
              ...btnPrimary,
              ...(!city || pendingLocation ? btnDisabled : {}),
            }}
            disabled={!city || !!pendingLocation}
            onClick={() => setStep(3)}
          >
            {t('onboarding.next')}
          </button>
        </div>
        {progressDots}
      </div>
    </div>
  )

  // ─── Step 3 — Plants ─────────────────────────────────────────────────────────

  return (
    <div style={page}>
      <div style={scrollArea}>

        <h1 style={h1}>{t('onboarding.step3.heading')}</h1>
        <p style={{ ...muted, marginBottom: '24px' }}>
          {t('onboarding.step3.subtitle')}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {PLANTS.map(plant => {
            const sel = selectedPlants.includes(plant.id)
            return (
              <button
                key={plant.id}
                onClick={() => togglePlant(plant.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 16px',
                  fontSize: '14px',
                  fontFamily: 'var(--font-body)',
                  fontWeight: 500,
                  borderRadius: '100px',
                  border: `1.5px solid ${sel ? 'var(--green)' : 'var(--border)'}`,
                  background: sel ? 'var(--green-light)' : '#fff',
                  color: sel ? 'var(--green-dark)' : 'var(--text)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <span>{plant.emoji}</span>
                <span>{plant.name}</span>
              </button>
            )
          })}
        </div>

      </div>

      <div style={footer}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={btnOutline} onClick={() => handleComplete(true)}>
            {t('onboarding.step3.skip')}
          </button>
          <button style={btnPrimary} onClick={() => handleComplete(false)}>
            {t('onboarding.step3.done')}
          </button>
        </div>
        {progressDots}
      </div>
    </div>
  )
}
