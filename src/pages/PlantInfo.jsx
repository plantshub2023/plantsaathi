import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ExternalLink, Heart } from 'lucide-react'
import { plantshubCatalogue } from '../data/plantshubCatalogue.js'
import { getZone } from '../data/climateZones.js'
import { useStorage } from '../hooks/useStorage.js'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { withPlantshubUtm } from '../utils/plantshubLinks.js'

// ─────────────────────────────────────────────────────────────────────────────
// Plant Encyclopedia — single plant detail. Phase 1 shows what the catalogue
// already knows (photo, family, type tags, suited climate zones) plus a buy
// link to plantshub.in and a wishlist toggle. A real care guide (water/light/
// soil) is a later phase — a placeholder card marks its spot.
// ─────────────────────────────────────────────────────────────────────────────

const T = { display: 'var(--font-display)', body: 'var(--font-body)' }

export default function PlantInfo() {
  const navigate = useNavigate()
  const { slug } = useParams()
  const plant = plantshubCatalogue.find(p => p.slug === slug)
  usePageTitle(plant ? plant.name : 'Plant')

  const { isInWishlist, addToWishlist, removeFromWishlist } = useStorage()
  const [imgErr, setImgErr] = useState(false)
  const [, force] = useState(0)   // re-render after wishlist toggle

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

  const saved = isInWishlist(plant.id)
  const zones = (plant.climate || []).map(getZone).filter(Boolean)
  const price = plant.salePrice != null ? plant.salePrice : plant.price

  function toggleWishlist() {
    if (saved) removeFromWishlist(plant.id)
    else addToWishlist(plant)
    force(n => n + 1)
  }

  return (
    <div style={{ minHeight: '100svh', background: '#f0ede6', fontFamily: T.body, color: 'var(--text)', paddingBottom: 96 }}>

      {/* Photo header */}
      <div style={{ position: 'relative', height: 300, background: '#E7F3EC', overflow: 'hidden' }}>
        {plant.image && !imgErr
          ? <img src={plant.image} alt={plant.name} onError={() => setImgErr(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96 }}>{plant.emoji || '🌿'}</div>}

        <button onClick={() => navigate(-1)} aria-label="Back" style={{ position: 'absolute', top: 16, left: 16, width: 40, height: 40, borderRadius: 999, background: 'rgba(255,255,255,0.92)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
          <ChevronLeft size={22} color="var(--text)" />
        </button>
        <button onClick={toggleWishlist} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} style={{ position: 'absolute', top: 16, right: 16, width: 40, height: 40, borderRadius: 999, background: 'rgba(255,255,255,0.92)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
          <Heart size={20} color={saved ? '#E0526D' : '#4a4a44'} fill={saved ? '#E0526D' : 'none'} />
        </button>

        {!plant.inStock && (
          <span style={{ position: 'absolute', bottom: 30, left: 18, fontSize: 11, fontWeight: 700, color: '#fff', background: '#C0603A', borderRadius: 999, padding: '4px 10px' }}>
            Out of stock
          </span>
        )}
      </div>

      {/* Content sheet */}
      <div style={{ background: '#f0ede6', borderRadius: '24px 24px 0 0', marginTop: -22, position: 'relative', padding: '22px 18px 0' }}>
        <h1 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 26, lineHeight: 1.12, color: 'var(--text)', margin: 0 }}>{plant.name}</h1>
        {plant.family && (
          <p style={{ fontFamily: T.display, fontStyle: 'italic', fontSize: 14, color: 'var(--muted)', margin: '4px 0 0', textTransform: 'capitalize' }}>
            {plant.family} family
          </p>
        )}

        {/* Type tags */}
        {(plant.types || []).length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 15 }}>
            {plant.types.slice(0, 5).map(tp => (
              <span key={tp} style={{ fontSize: 12, fontWeight: 600, color: 'var(--green-dark)', background: 'var(--green-light)', borderRadius: 999, padding: '6px 12px', textTransform: 'capitalize' }}>
                {tp.replace(/-/g, ' ')}
              </span>
            ))}
          </div>
        )}

        {/* Suited climate zones */}
        {zones.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)', marginBottom: 9 }}>Grows well in your kind of weather</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {zones.slice(0, 8).map(z => (
                <span key={z.code} style={{ fontSize: 12, color: 'var(--text)', background: '#fff', border: '1px solid #eee', borderRadius: 999, padding: '6px 11px' }}>
                  {z.emoji} {z.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Care guide placeholder (phase 2) */}
        <div style={{ marginTop: 20, background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, padding: 16 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)' }}>🌱 Care guide</div>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '6px 0 0', lineHeight: 1.5 }}>
            Watering, light and soil tips for this plant are coming soon.
          </p>
        </div>

        {/* Buy / view on Plantshub */}
        <a
          href={withPlantshubUtm(plant.url, 'plant_info', plant.slug || plant.id)}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18, padding: '15px 0', background: 'var(--green)', color: '#fff', borderRadius: 16, fontSize: 15, fontWeight: 700, textDecoration: 'none' }}
        >
          {plant.inStock ? `Buy on Plantshub · ₹${price}` : 'View on Plantshub'}
          <ExternalLink size={16} />
        </a>
      </div>

      <BottomNav />
    </div>
  )
}
