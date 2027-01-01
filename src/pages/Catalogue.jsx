import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStorage } from '../hooks/useStorage.js'
import BottomNav from '../components/BottomNav.jsx'
import { plantshubCatalogue } from '../data/plantshubCatalogue.js'
import { getZone } from '../data/climateZones.js'
import { getFamily, familySlugToDataName } from '../data/plantFamilies.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'
import { withPlantshubUtm } from '../utils/plantshubLinks.js'

// Sister-zone fallbacks for Indian climate zones that have sparse/zero
// direct tags in plantshubCatalogue.js so no user ever hits a 0-plant dead end.
const CLIMATE_FALLBACK_ZONES = {
  Z0:  ['Z1', 'Z2'],
  Z4:  ['Z3', 'Z2', 'Z7'],
  Z5:  ['Z7', 'Z12', 'Z3'],
  Z6:  ['Z3', 'Z7', 'Z12'],
  Z8:  ['Z16', 'Z17', 'Z12'],
  Z9:  ['Z3', 'Z12', 'Z7'],
  Z10: ['Z12', 'Z7', 'Z3'],
  Z11: ['Z12', 'Z7'],
  Z13: ['Z12', 'Z16', 'Z7'],
  Z14: ['Z12', 'Z7'],
  Z18: ['Z12', 'Z16', 'Z17'],
}

function cleanDisplayName(name) {
  if (!name) return ''
  return name.replace(/^buy\s+/i, '').trim()
}

function matchCategory(plant, filterType, slug) {
  if (filterType === 'location') return plant.locations.includes(slug)
  if (filterType === 'type')     return plant.types.includes(slug)
  if (filterType === 'trending') return plant.types.includes(slug)
  if (filterType === 'climate') {
    const zones = Array.isArray(plant.climate) ? plant.climate : []
    if (zones.includes(slug)) return true
    const fallbacks = CLIMATE_FALLBACK_ZONES[slug] || []
    return fallbacks.some(z => zones.includes(z))
  }
  if (filterType === 'family') {
    const target = familySlugToDataName(slug)
    return (plant.family || '').toLowerCase() === target
  }
  return true
}

function resolveTitle(filterType, slug, t) {
  if (filterType === 'climate') {
    const z = getZone(slug)
    return z ? t('catalogue.titleClimate', { emoji: z.emoji, name: z.name }) : t('catalogue.titleFallback')
  }
  if (filterType === 'family') {
    const f = getFamily(slug)
    return f ? t('catalogue.titleFamily', { emoji: f.emoji, name: f.name }) : t('catalogue.titleFallback')
  }
  const key = `catalogue.title.${filterType}.${slug}`
  const label = t(key)
  return label === key ? t('catalogue.titleFallback') : label
}

// ─── Plant thumbnail with image-error fallback ──────────────────────────────

function PlantThumbnail({ plant }) {
  const [errored, setErrored] = useState(false)
  if (!plant.image || errored) {
    return (
      <div style={{
        width:          '100%',
        height:         '100%',
        background:     '#E8F5F0',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        fontSize:       '48px',
      }}>{plant.emoji}</div>
    )
  }
  return (
    <img
      src={plant.image}
      alt={plant.name}
      loading="lazy"
      onError={() => setErrored(true)}
      style={{
        width:     '100%',
        height:    '100%',
        objectFit: 'cover',
        display:   'block',
      }}
    />
  )
}

// ─── Plant card ─────────────────────────────────────────────────────────────

function PlantCard({ plant, isInWishlist, onOpen, onBuy, onToggleWishlist }) {
  const { t } = useT()
  const heart = isInWishlist
  const displayName = cleanDisplayName(plant.name)
  return (
    <div style={{
      background:   '#fff',
      borderRadius: '16px',
      overflow:     'hidden',
      boxShadow:    '0 2px 8px rgba(0,0,0,0.06)',
      position:     'relative',
    }}>
      <div
        onClick={() => onOpen(plant)}
        style={{ height: '140px', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
      >
        <PlantThumbnail plant={plant} />
        <div style={{
          position:     'absolute',
          top:          '8px',
          left:         '8px',
          fontSize:     '10px',
          fontWeight:   600,
          color:        '#fff',
          padding:      '3px 8px',
          borderRadius: '10px',
          background:   plant.inStock ? '#1D9E75' : '#FF6B6B',
        }}>
          {plant.inStock ? t('catalogue.inStockBadge') : t('catalogue.outOfStockBadge')}
        </div>
      </div>

      <div style={{ padding: '10px' }}>
        <div
          onClick={() => onOpen(plant)}
          style={{
            fontSize:        '13px',
            fontWeight:      600,
            color:           '#1a1a1a',
            lineHeight:      1.3,
            minHeight:       '34px',
            display:         '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow:        'hidden',
            textOverflow:    'ellipsis',
            cursor:          'pointer',
          }}
        >
          {displayName}
        </div>

        <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {plant.salePrice != null ? (
            <>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#1D9E75' }}>
                ₹{plant.salePrice}
              </span>
              <span style={{ fontSize: '12px', color: '#aaa', textDecoration: 'line-through' }}>
                ₹{plant.price}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#1D9E75' }}>
              ₹{plant.price}
            </span>
          )}
        </div>

        <div style={{ marginTop: '8px', display: 'flex', gap: '6px' }}>
          {plant.inStock ? (
            <button
              onClick={() => onBuy(plant)}
              style={{
                flex:         3,
                borderRadius: '12px',
                padding:      '6px 0',
                fontSize:     '11px',
                fontWeight:   600,
                border:       'none',
                cursor:       'pointer',
                background:   '#1D9E75',
                color:        '#fff',
                fontFamily:   'var(--font-body)',
              }}
            >
              {t('catalogue.buy')}
            </button>
          ) : (
            <button
              onClick={() => onOpen(plant)}
              style={{
                flex:         3,
                borderRadius: '12px',
                padding:      '6px 0',
                fontSize:     '11px',
                fontWeight:   500,
                border:       '1px solid #d9d6cc',
                cursor:       'pointer',
                background:   '#f7f5ef',
                color:        '#6b6a63',
                fontFamily:   'var(--font-body)',
              }}
            >
              Details
            </button>
          )}
          <button
            onClick={() => onToggleWishlist(plant)}
            aria-label={heart ? t('catalogue.removeFromWishlist') : t('catalogue.addToWishlist')}
            style={{
              width:        '36px',
              background:   heart ? '#FFF0F0' : '#fff',
              border:       `1.5px solid ${heart ? '#FF6B6B' : '#1D9E75'}`,
              borderRadius: '12px',
              fontSize:     '16px',
              cursor:       'pointer',
              padding:      0,
              fontFamily:   'var(--font-body)',
            }}
          >
            {heart ? '❤️' : '🤍'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function Catalogue() {
  const { t } = useT()
  const navigate = useNavigate()
  const params   = useParams()
  const [searchParams] = useSearchParams()
  const filterType = params.filterType                          // 'location' | 'type' | 'trending' | undefined (search)
  const slug       = params.slug
  const isSearchMode = !filterType
  const initialQ     = isSearchMode ? (searchParams.get('q') || '') : ''

  const { getWishlist, isInWishlist, addToWishlist, removeFromWishlist } = useStorage()

  const [searchQuery,  setSearchQuery]  = useState(initialQ)
  const [stockFilter,  setStockFilter]  = useState('in-stock')  // default to buyable in-stock plants
  const [toast,        setToast]        = useState(null)
  // Local wishlist mirror so heart state flips instantly without re-mounting.
  const [wishlistIds, setWishlistIds] = useState(() => new Set(getWishlist().map(i => i.id)))

  function showToast(message, type = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast(null), 2500)
  }

  const title = isSearchMode ? t('catalogue.searchTitle') : resolveTitle(filterType, slug, t)
  usePageTitle(title)

  const filtered = useMemo(() => {
    let list = plantshubCatalogue.filter(p => p.price > 0)
    if (!isSearchMode) {
      list = list.filter(p => matchCategory(p, filterType, slug))
    }
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      list = list.filter(p => {
        const name = cleanDisplayName(p.name).toLowerCase()
        const fam  = (p.family || '').toLowerCase()
        const types = (p.types || []).join(' ').toLowerCase()
        return name.includes(q) || fam.includes(q) || types.includes(q)
      })
    }
    if (stockFilter === 'in-stock')     list = list.filter(p => p.inStock)
    if (stockFilter === 'out-of-stock') list = list.filter(p => !p.inStock)

    const rank = (p) => {
      let score = p.inStock ? 100 : 0
      if (q) {
        const n = cleanDisplayName(p.name).toLowerCase()
        const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        if (n === q) score += 60
        else if (new RegExp(`^${esc}\\b`).test(n)) score += 48
        else if (new RegExp(`\\b${esc}\\b`).test(n)) score += 36
        else if (n.startsWith(q)) score += 24
        else if (n.includes(q)) score += 10
      }
      if (filterType === 'climate' && Array.isArray(p.climate) && p.climate.includes(slug)) {
        score += 15
      }
      return score
    }

    return [...list].sort((a, b) => rank(b) - rank(a))
  }, [filterType, slug, isSearchMode, searchQuery, stockFilter])

  function handleOpen(plant) {
    navigate(`/plant/${plant.slug}`)
  }

  function handleBuy(plant) {
    const campaign = filterType ? `catalogue_${filterType}` : 'catalogue_search'
    window.open(withPlantshubUtm(plant.url, campaign, plant.slug || plant.id), '_blank')
  }

  function handleToggleWishlist(plant) {
    if (wishlistIds.has(plant.id)) {
      removeFromWishlist(plant.id)
      setWishlistIds(prev => {
        const next = new Set(prev); next.delete(plant.id); return next
      })
      showToast(t('catalogue.toastRemoved'), 'error')
    } else {
      addToWishlist(plant)
      setWishlistIds(prev => new Set(prev).add(plant.id))
      showToast(t('catalogue.toastAdded'), 'success')
    }
  }

  const stockChips = [
    { key: 'all',          label: t('catalogue.chipAll') },
    { key: 'in-stock',     label: t('catalogue.chipInStock') },
    { key: 'out-of-stock', label: t('catalogue.chipOutOfStock') },
  ]

  return (
    <div style={{
      minHeight:     '100svh',
      background:    '#f0ede6',
      fontFamily:    'var(--font-body)',
      color:         'var(--text)',
      paddingBottom: '88px',
    }}>
      <style>{`
        .cat-chip-scroll::-webkit-scrollbar { display: none; }
        @keyframes phToastFade {
          0%   { opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>

      {/* Header */}
      <div style={{
        background: '#1D9E75',
        padding:    '14px 16px',
        display:    'flex',
        alignItems: 'center',
        gap:        '12px',
      }}>
        <button
          onClick={() => navigate(-1)}
          aria-label={t('catalogue.back')}
          style={{
            background: 'none',
            border:     'none',
            fontSize:   '22px',
            color:      '#fff',
            cursor:     'pointer',
            padding:    0,
            lineHeight: 1,
            fontFamily: 'var(--font-body)',
          }}
        >
          ←
        </button>
        <div>
          <div style={{
            fontFamily: '"DM Serif Display", serif',
            fontSize:   '18px',
            color:      '#fff',
            lineHeight: 1.1,
          }}>
            {title}
          </div>
          <div style={{
            fontSize:  '11px',
            color:     'rgba(255,255,255,0.85)',
            marginTop: '3px',
          }}>
            {filtered.length} {filtered.length === 1 ? t('catalogue.plant') : t('catalogue.plants')} {t('catalogue.found')}
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={{ margin: '12px 16px', position: 'relative' }}>
        <span style={{
          position:      'absolute',
          left:          '16px',
          top:           '50%',
          transform:     'translateY(-50%)',
          fontSize:      '18px',
          color:         '#aaa',
          pointerEvents: 'none',
        }}>🔍</span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoFocus={isSearchMode}
          placeholder={isSearchMode
            ? t('catalogue.searchPlaceholder')
            : t('catalogue.filterPlaceholder')}
          style={{
            background:   '#fff',
            borderRadius: '25px',
            padding:      '12px 16px 12px 44px',
            fontSize:     '15px',
            border:       'none',
            outline:      'none',
            width:        '100%',
            boxSizing:    'border-box',
            boxShadow:    '0 2px 8px rgba(0,0,0,0.1)',
            fontFamily:   'var(--font-body)',
          }}
        />
      </div>

      {/* Stock filter chips */}
      <div
        className="cat-chip-scroll"
        style={{
          padding:         '0 16px 12px',
          display:         'flex',
          gap:             '8px',
          overflowX:       'auto',
          scrollbarWidth:  'none',
          msOverflowStyle: 'none',
        }}
      >
        {stockChips.map(chip => {
          const active = stockFilter === chip.key
          return (
            <button
              key={chip.key}
              onClick={() => setStockFilter(chip.key)}
              style={{
                cursor:       'pointer',
                whiteSpace:   'nowrap',
                padding:      '6px 14px',
                borderRadius: '20px',
                fontSize:     '12px',
                transition:   'all 0.2s',
                background:   active ? '#1D9E75' : '#fff',
                border:       `1.5px solid ${active ? '#1D9E75' : '#E0E0E0'}`,
                color:        active ? '#fff' : '#555',
                fontFamily:   'var(--font-body)',
              }}
            >
              {chip.label}
            </button>
          )
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding:   '40px 20px',
          fontSize:  '14px',
          color:     '#888',
        }}>
          {t('catalogue.empty')}
        </div>
      ) : (
        <div style={{
          padding:             '0 16px',
          display:             'grid',
          gridTemplateColumns: '1fr 1fr',
          gap:                 '12px',
        }}>
          {filtered.map(p => (
            <PlantCard
              key={p.id}
              plant={p}
              isInWishlist={wishlistIds.has(p.id)}
              onOpen={handleOpen}
              onBuy={handleBuy}
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position:     'fixed',
          bottom:       '90px',
          left:         '50%',
          transform:    'translateX(-50%)',
          background:   toast.type === 'success' ? '#1D9E75' : '#FF6B6B',
          color:        '#fff',
          padding:      '10px 20px',
          borderRadius: '20px',
          fontSize:     '13px',
          fontWeight:   500,
          boxShadow:    '0 4px 12px rgba(0,0,0,0.15)',
          zIndex:       1000,
          animation:    'phToastFade 2.5s ease forwards',
          fontFamily:   'var(--font-body)',
        }}>
          {toast.message}
        </div>
      )}

      <BottomNav />
    </div>
  )
}
