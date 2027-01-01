import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ExternalLink, Heart, Sun, Droplets, MapPin, Sparkles, Plus, Check } from 'lucide-react'
import { plantshubCatalogue } from '../data/plantshubCatalogue.js'
import { getZone } from '../data/climateZones.js'
import { useStorage } from '../hooks/useStorage.js'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { withPlantshubUtm } from '../utils/plantshubLinks.js'

const T = { display: 'var(--font-display)', body: 'var(--font-body)' }

function cleanName(name) {
  return (name || '').replace(/^buy\s+/i, '').trim()
}

function deriveCareGuide(plant) {
  const types  = plant.types || []
  const locs   = plant.locations || []
  const family = (plant.family || '').toLowerCase()
  const isSucculent = types.includes('succulent') || family.includes('cactus') || family.includes('succulent')
  const isIndoor    = locs.includes('indoor') || locs.includes('bedroom') || locs.includes('office')
  const isOutdoor   = locs.includes('outdoor') || locs.includes('balcony')
  const isFlowering = types.includes('flowering')
  const isLowMaint  = types.includes('low-maintenance')

  const waterDays = isSucculent ? 9 : isLowMaint ? 5 : isFlowering ? 2 : 3
  const waterText = isSucculent
    ? 'Every 7–10 days · let soil dry completely'
    : isFlowering
      ? 'Every 2–3 days · keep soil lightly moist'
      : isLowMaint
        ? 'Every 4–6 days · water when top inch is dry'
        : 'Every 3–4 days · adjust for summer heat'

  const lightText = isSucculent
    ? 'Bright direct sun (4–6 hrs/day)'
    : isIndoor && !isOutdoor
      ? 'Bright indirect light · avoid harsh noon sun'
      : isFlowering
        ? 'Morning sun + bright light (4+ hrs/day)'
        : 'Bright filtered light or partial sun'

  const soilText = isSucculent
    ? 'Fast-draining cactus / sandy gritty mix'
    : 'Well-draining cocopeat + compost + perlite mix'

  const careLevel = isSucculent || isLowMaint ? 'Easy · Beginner friendly' : isFlowering ? 'Moderate · Loves regular sun' : 'Easy to Moderate'
  const category  = isSucculent ? 'succulent' : isFlowering ? 'flowering' : isIndoor ? 'indoor' : 'tropical'

  return { waterDays, waterText, lightText, soilText, careLevel, category }
}

export default function PlantInfo() {
  const navigate = useNavigate()
  const { slug } = useParams()
  const plant = plantshubCatalogue.find(p => p.slug === slug)
  const displayName = plant ? cleanName(plant.name) : 'Plant'
  usePageTitle(displayName)

  const { getUser, getPlants, addPlant, isInWishlist, addToWishlist, removeFromWishlist } = useStorage()
  const [imgErr, setImgErr] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const [, force] = useState(0)

  if (!plant) {
    return (
      <div style={{ minHeight: '100svh', background: '#f0ede6', fontFamily: T.body, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 52 }}>🌵</div>
        <p style={{ color: 'var(--muted)', margin: 0 }}>Sorry, we couldn't find that plant.</p>
        <button onClick={() => navigate('/encyclopedia')} style={{ padding: '11px 22px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontFamily: T.body }}>
          Back to Encyclopedia
        </button>
      </div>
    )
  }

  const user = getUser() || {}
  const saved = isInWishlist(plant.id)
  const zones = (plant.climate || []).map(getZone).filter(Boolean)
  const price = plant.salePrice != null ? plant.salePrice : plant.price
  const care  = deriveCareGuide(plant)
  const alreadyInGarden = justAdded || getPlants().some(p => (p.name || '').toLowerCase() === displayName.toLowerCase())
  const fitsUserZone = user.zone && Array.isArray(plant.climate) && plant.climate.includes(user.zone)

  function toggleWishlist() {
    if (saved) removeFromWishlist(plant.id)
    else addToWishlist(plant)
    force(n => n + 1)
  }

  function handleAddToGarden() {
    if (alreadyInGarden) {
      navigate('/garden')
      return
    }
    addPlant({
      name:      displayName,
      emoji:     plant.emoji || '🌿',
      waterDays: care.waterDays,
      category:  care.category,
      photo:     plant.image || null,
      notes:     '',
    })
    setJustAdded(true)
  }

  return (
    <div style={{ minHeight: '100svh', background: '#f0ede6', fontFamily: T.body, color: 'var(--text)', paddingBottom: 108 }}>

      {/* Photo header */}
      <div style={{ position: 'relative', height: 300, background: '#E7F3EC', overflow: 'hidden' }}>
        {plant.image && !imgErr
          ? <img src={plant.image} alt={displayName} onError={() => setImgErr(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96 }}>{plant.emoji || '🌿'}</div>}

        <button onClick={() => navigate(-1)} aria-label="Back" style={{ position: 'absolute', top: 16, left: 16, width: 40, height: 40, borderRadius: 999, background: 'rgba(255,255,255,0.92)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
          <ChevronLeft size={22} color="var(--text)" />
        </button>
        <button onClick={toggleWishlist} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} style={{ position: 'absolute', top: 16, right: 64, width: 40, height: 40, borderRadius: 999, background: 'rgba(255,255,255,0.92)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
          <Heart size={20} color={saved ? '#E0526D' : '#4a4a44'} fill={saved ? '#E0526D' : 'none'} />
        </button>

        <div style={{ position: 'absolute', bottom: 30, left: 18, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', background: plant.inStock ? '#1D9E75' : '#C0603A', borderRadius: 999, padding: '4px 10px' }}>
            {plant.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
          {fitsUserZone && (
            <span style={{ fontSize: 11, fontWeight: 700, color: '#0F3D30', background: '#DFF3E8', borderRadius: 999, padding: '4px 10px' }}>
              ✓ Great for your zone ({user.zone})
            </span>
          )}
        </div>
      </div>

      {/* Content sheet */}
      <div style={{ background: '#f0ede6', borderRadius: '24px 24px 0 0', marginTop: -22, position: 'relative', padding: '22px 18px 0' }}>
        <h1 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 25, lineHeight: 1.15, color: 'var(--text)', margin: 0 }}>{displayName}</h1>
        {plant.family && (
          <p style={{ fontFamily: T.display, fontStyle: 'italic', fontSize: 14, color: 'var(--muted)', margin: '4px 0 0', textTransform: 'capitalize' }}>
            {plant.family} family
          </p>
        )}

        {/* Type tags */}
        {(plant.types || []).length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 14 }}>
            {plant.types.slice(0, 5).map(tp => (
              <span key={tp} style={{ fontSize: 12, fontWeight: 600, color: 'var(--green-dark)', background: 'var(--green-light)', borderRadius: 999, padding: '5px 11px', textTransform: 'capitalize' }}>
                {tp.replace(/-/g, ' ')}
              </span>
            ))}
          </div>
        )}

        {/* Smart Indian Care Guide */}
        <div style={{ marginTop: 18, background: '#fff', border: '1px solid #ecebe4', borderRadius: 18, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>🌱 Quick Care Guide (India)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ width: 32, height: 32, borderRadius: 10, background: '#E6F4F1', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Droplets size={16} color="#0F6E56" />
              </span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>Watering</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 1 }}>{care.waterText}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ width: 32, height: 32, borderRadius: 10, background: '#FDF3DC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Sun size={16} color="#B47A1E" />
              </span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>Sunlight</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 1 }}>{care.lightText}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ width: 32, height: 32, borderRadius: 10, background: '#EEF4EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Sparkles size={16} color="#3D6B35" />
              </span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>Soil &amp; Effort</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 1 }}>{care.soilText} · {care.careLevel}</div>
              </div>
            </div>
            {(plant.locations || []).length > 0 && (
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: '#F3ECE8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MapPin size={16} color="#9A5B3A" />
                </span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>Best Spots</div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 1, textTransform: 'capitalize' }}>
                    {plant.locations.slice(0, 5).map(l => l.replace(/-/g, ' ')).join(' · ')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Suited climate zones */}
        {zones.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)', marginBottom: 9 }}>Thrives in these Indian climates</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {zones.slice(0, 8).map(z => (
                <span key={z.code} style={{ fontSize: 12, color: 'var(--text)', background: '#fff', border: '1px solid #eee', borderRadius: 999, padding: '6px 11px' }}>
                  {z.emoji} {z.code} · {z.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons: Add to My Garden + Buy on PlantsHub */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
          {plant.inStock && price > 0 && (
            <a
              href={withPlantshubUtm(plant.url, 'plant_info', plant.slug || plant.id)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '15px 0', background: 'var(--green)', color: '#fff', borderRadius: 16, fontSize: 15, fontWeight: 700, textDecoration: 'none', boxShadow: '0 8px 20px -10px rgba(29,158,117,0.75)' }}
            >
              Buy on PlantsHub · ₹{price}
              <ExternalLink size={16} />
            </a>
          )}

          <button
            onClick={handleAddToGarden}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px 0', background: alreadyInGarden ? '#E8F5F0' : '#fff', color: '#0F6E56', border: '1.5px solid #1D9E75', borderRadius: 16, fontSize: 14.5, fontWeight: 700, cursor: 'pointer', fontFamily: T.body }}
          >
            {alreadyInGarden ? <Check size={17} /> : <Plus size={17} />}
            {alreadyInGarden ? 'In Your Garden · View Care' : 'Already Own This? Add to My Garden'}
          </button>

          {!plant.inStock && (
            <a
              href={withPlantshubUtm(plant.url, 'plant_info_oos', plant.slug || plant.id)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '12px 0', background: 'transparent', color: 'var(--muted)', borderRadius: 12, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}
            >
              Check availability on PlantsHub <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
