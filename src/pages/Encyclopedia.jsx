import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ChevronLeft } from 'lucide-react'
import { plantshubCatalogue } from '../data/plantshubCatalogue.js'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

// ─────────────────────────────────────────────────────────────────────────────
// Plant Encyclopedia — the "Discover" plant library. A browsable, searchable
// grid of the full plantshub catalogue (real photos), filterable by plant type.
// Phase 1 = browse only; per-plant care content comes later. Styled to match
// the redesigned Home (Fraunces + DM Sans, brand greens on #f0ede6).
// ─────────────────────────────────────────────────────────────────────────────

const T = { display: 'var(--font-display)', body: 'var(--font-body)' }
const PAGE = 30

// Filter chips → values that appear in each plant's `types` array.
const FILTERS = [
  { slug: 'all',             label: 'All'         },
  { slug: 'flowering',       label: 'Flowering'   },
  { slug: 'succulent',       label: 'Succulents'  },
  { slug: 'air-purifying',   label: 'Air Purifier'},
  { slug: 'low-maintenance', label: 'Low Care'    },
  { slug: 'herbs',           label: 'Herbs'       },
  { slug: 'fruit',           label: 'Fruit'       },
  { slug: 'climber',         label: 'Climbers'    },
  { slug: 'hanging',         label: 'Hanging'     },
  { slug: 'bonsai',          label: 'Bonsai'      },
]

// Photo with graceful emoji fallback on missing / broken image.
function PlantImg({ plant, height }) {
  const [err, setErr] = useState(false)
  if (!plant.image || err) {
    return (
      <div style={{ width: '100%', height, background: '#E7F3EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>
        {plant.emoji || '🌿'}
      </div>
    )
  }
  return (
    <img
      src={plant.image}
      alt={plant.name}
      loading="lazy"
      onError={() => setErr(true)}
      style={{ width: '100%', height, objectFit: 'cover', display: 'block' }}
    />
  )
}

export default function Encyclopedia() {
  usePageTitle('Plant Encyclopedia')
  const navigate = useNavigate()

  const [q, setQ]           = useState('')
  const [filter, setFilter] = useState('all')
  const [count, setCount]   = useState(PAGE)

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return plantshubCatalogue.filter(p => {
      if (filter !== 'all' && !(p.types || []).includes(filter)) return false
      if (term && !(p.name || '').toLowerCase().includes(term)) return false
      return true
    })
  }, [q, filter])

  const shown = filtered.slice(0, count)

  function pickFilter(slug) { setFilter(slug); setCount(PAGE) }
  function onSearch(v)      { setQ(v);        setCount(PAGE) }

  return (
    <div style={{ minHeight: '100svh', background: '#f0ede6', fontFamily: T.body, color: 'var(--text)', paddingBottom: 88 }}>
      <style>{`.enc-hs::-webkit-scrollbar{display:none}.enc-hs{scrollbar-width:none;-ms-overflow-style:none}.enc-card:active{transform:scale(.98)}`}</style>

      <div style={{ padding: '0 18px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 16 }}>
          <button onClick={() => navigate(-1)} aria-label="Back" style={{ width: 38, height: 38, borderRadius: 12, background: '#fff', border: '1px solid #ececec', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
            <ChevronLeft size={20} color="var(--text)" />
          </button>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>Discover</div>
            <div style={{ fontFamily: T.display, fontWeight: 500, fontSize: 24, lineHeight: 1.05, color: 'var(--green-dark)' }}>Plant Encyclopedia</div>
          </div>
        </div>
        <p style={{ fontSize: 13, color: '#8a8a82', margin: '9px 0 0' }}>{filtered.length} plants to explore</p>

        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginTop: 14, padding: '12px 14px', background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, boxShadow: '0 1px 2px rgba(20,40,30,.04),0 10px 22px -16px rgba(20,40,30,.22)' }}>
          <Search size={19} color="#9a9a92" strokeWidth={1.9} />
          <input
            value={q}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search plants by name…"
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontSize: 14.5, color: 'var(--text)', fontFamily: T.body }}
          />
        </div>

        {/* Filter chips */}
        <div className="enc-hs" style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '14px -18px 0', padding: '0 18px 4px' }}>
          {FILTERS.map(f => {
            const on = filter === f.slug
            return (
              <button
                key={f.slug}
                onClick={() => pickFilter(f.slug)}
                style={{ flexShrink: 0, padding: '8px 15px', borderRadius: 999, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: T.body, background: on ? 'var(--green)' : '#fff', color: on ? '#fff' : 'var(--text)', border: `1px solid ${on ? 'var(--green)' : '#eee'}` }}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 18 }}>
          {shown.map(p => (
            <button
              key={p.id}
              className="enc-card"
              onClick={() => navigate(`/plant/${p.slug}`)}
              style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', border: '1px solid #eee', cursor: 'pointer', padding: 0, textAlign: 'left', transition: 'transform .15s' }}
            >
              <PlantImg plant={p} height={130} />
              <div style={{ padding: '9px 10px 11px' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', lineHeight: 1.3, minHeight: 34, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {p.name}
                </div>
                {p.family && (
                  <div style={{ fontSize: 11.5, color: '#8a8a82', marginTop: 3, textTransform: 'capitalize', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.family}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {shown.length === 0 && (
          <p style={{ textAlign: 'center', color: '#8a8a82', fontSize: 14, margin: '44px 0' }}>
            No plants found. Try another search or filter.
          </p>
        )}

        {count < filtered.length && (
          <button
            onClick={() => setCount(c => c + PAGE)}
            style={{ display: 'block', margin: '22px auto 0', padding: '12px 26px', background: '#fff', border: '1px solid var(--green)', color: 'var(--green-dark)', borderRadius: 999, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: T.body }}
          >
            Load more ({filtered.length - count} left)
          </button>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
