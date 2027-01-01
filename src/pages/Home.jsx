import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, SlidersHorizontal, ArrowRight, ChevronRight, Sparkles,
  Droplets, Sun, Mountain, Sprout, Stethoscope, Camera, Gauge,
  Home as HomeIcon, Fan, Bed, ChefHat, Briefcase,
} from 'lucide-react'
import { useStorage } from '../hooks/useStorage.js'
import { climateZones, getZone, getZonesInDisplayOrder } from '../data/climateZones.js'
import { plantFamilies } from '../data/plantFamilies.js'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'

// ─────────────────────────────────────────────────────────────────────────────
// Home = the plant-discovery screen (browse & find your next plant), rebuilt to
// the approved "Refined botanical" (1a) redesign. Structure/artwork follow the
// design bundle; data (zone, families, spaces, trending) and routes are wired
// to this app's own sources. Notification bell is the global <NotificationBell/>
// (App.jsx, fixed top-right) — we don't render a second one here.
// ─────────────────────────────────────────────────────────────────────────────

// Rooms → real catalogue location slugs, each with a line-glyph + wash (no emoji).
const SPACES = [
  { slug: 'indoor',  label: 'Indoor',  Icon: HomeIcon,  grad: ['#DCEFE6', '#BFE0D0'], stroke: '#0F6E56' },
  { slug: 'balcony', label: 'Balcony', Icon: Fan,       grad: ['#F7ECD6', '#F0DBAE'], stroke: '#A9782A' },
  { slug: 'bedroom', label: 'Bedroom', Icon: Bed,       grad: ['#F6E6EA', '#EDCDD6'], stroke: '#B25E76' },
  { slug: 'kitchen', label: 'Kitchen', Icon: ChefHat,   grad: ['#DDECEE', '#C2DEE0'], stroke: '#2E6B6E' },
  { slug: 'office',  label: 'Office',  Icon: Briefcase, grad: ['#E7EEE2', '#CFE0C2'], stroke: '#4C6B3C' },
  { slug: 'outdoor', label: 'Outdoor', Icon: Sun,       grad: ['#DCEFE6', '#BFE0D0'], stroke: '#0F6E56' },
]

// Colour dot cycled across the family pills.
const FAMILY_DOTS = ['#1D9E75', '#7F9A6A', '#C97B94', '#2E6B6E', '#C79A3C', '#3E8E6E']

// Trending collections → real catalogue trending slugs.
const TRENDING = [
  { slug: 'gift',        label: 'Gift Plants',  tag: 'GIFTING', grad: ['#F3E2D6', '#E8C9B2'], leaf: '#B5613A', tagFg: '#8a4a29', textFg: '#5a2f18' },
  { slug: 'new-arrival', label: 'New Arrivals', tag: 'FRESH',   grad: ['#DCEFE6', '#BFE0D0'], leaf: '#0F6E56', tagFg: '#0F6E56', textFg: '#0F3D30' },
  { slug: 'premium',     label: 'Premium',      tag: 'RARE',    grad: ['#F7ECD6', '#F0DBAE'], leaf: '#A9782A', tagFg: '#8a6320', textFg: '#5c451a' },
]

const T = { display: 'var(--font-display)', body: 'var(--font-body)' }

// Pick a line-glyph + wash for a climate zone from its name (premium look,
// replacing the per-zone emoji with an art-directed icon).
function zoneStyle(zone) {
  const n = (zone.name || '').toLowerCase()
  if (n.includes('cold') || n.includes('alpine') || n.includes('hill')) return { Icon: Mountain, tint: '#E7EEE2', stroke: '#4C6B3C' }
  if (n.includes('arid'))                                                return { Icon: Sun,      tint: '#F7ECD6', stroke: '#A9782A' }
  if (n.includes('monsoon') || n.includes('coastal') || n.includes('wet')) return { Icon: Droplets, tint: '#DDECEE', stroke: '#2E6B6E' }
  if (n.includes('humid'))                                               return { Icon: Sun,      tint: '#F7ECD6', stroke: '#A9782A' }
  return { Icon: Sprout, tint: '#DCEFE6', stroke: '#0F6E56' }
}

// Decorative botanical leaf watermark inside gradient art blocks.
function LeafMark({ fill, size = 120, opacity = 0.33, right = -18, bottom = -20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', right, bottom, opacity }}>
      <path d="M80 22C48 26 28 46 24 82c32-2 52-22 56-60z" fill={fill} />
    </svg>
  )
}

function SectionHead({ title, sub, action, onAction }) {
  return (
    <div style={{ display: 'flex', alignItems: sub ? 'flex-end' : 'baseline', justifyContent: 'space-between', marginTop: 24 }}>
      <div>
        <h3 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 18, margin: 0, color: 'var(--text)', letterSpacing: '-.01em' }}>{title}</h3>
        {sub && <p style={{ fontSize: 12, color: '#8a8a82', margin: '3px 0 0' }}>{sub}</p>}
      </div>
      {action && (
        <button onClick={onAction} style={{ font: `600 12px/1 ${T.body}`, color: 'var(--green-dark)', background: 'none', border: 'none', cursor: 'pointer', flex: 'none' }}>
          {action}
        </button>
      )}
    </div>
  )
}

export default function Home() {
  const { t } = useT()
  usePageTitle('Home')
  const navigate = useNavigate()
  const { getUser } = useStorage()

  const [query, setQuery] = useState('')

  const user      = getUser() || {}
  const firstName = (user.name || 'there').split(' ')[0]
  const zoneCode  = user.zone || 'Z16'
  const userZone  = getZone(zoneCode) || climateZones.find(z => z.code === 'Z16')

  // User's zone first (highlighted), then the next few in display order.
  const otherZones = getZonesInDisplayOrder().filter(z => z.code !== userZone.code).slice(0, 6)
  const zoneCards  = [userZone, ...otherZones]

  const families = plantFamilies.slice(0, 6)

  function goSearch() {
    const q = query.trim()
    navigate(q ? `/catalogue/search?q=${encodeURIComponent(q)}` : '/catalogue/search')
  }

  const hs = { display: 'flex', overflowX: 'auto', margin: '14px -18px 0', padding: '2px 18px 4px' }

  return (
    <div style={{ minHeight: '100svh', background: '#f0ede6', fontFamily: T.body, color: 'var(--text)', paddingBottom: 88 }}>
      <style>{`
        .home-hs::-webkit-scrollbar { display: none; }
        .home-hs { scrollbar-width: none; -ms-overflow-style: none; }
        .home-lift { transition: transform .18s ease, box-shadow .18s ease; }
        .home-lift:active { transform: scale(.975); }
      `}</style>

      <div style={{ padding: '0 18px' }}>

        {/* ── Header: sprout mark (global NotificationBell floats top-right) ─── */}
        <div style={{ display: 'flex', alignItems: 'center', paddingTop: 16, paddingRight: 50, minHeight: 40 }}>
          <span style={{ width: 36, height: 36, borderRadius: 11, background: '#fff', border: '1px solid #ececec', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 2px rgba(0,0,0,.04)' }}>
            <svg width="21" height="21" viewBox="0 0 256 256"><path d="M128 176 C 84 176, 56 148, 56 102 C 56 90, 60 78, 66 70 C 108 78, 128 118, 128 176 Z" fill="#1D9E75" /><path d="M128 176 C 172 176, 200 148, 200 102 C 200 90, 196 78, 190 70 C 148 78, 128 118, 128 176 Z" fill="#1D9E75" /><rect x="122" y="150" width="12" height="42" rx="6" fill="#1D9E75" /><circle cx="128" cy="196" r="12" fill="#1D9E75" /></svg>
          </span>
        </div>

        {/* ── Greeting + title ──────────────────────────────────────────────── */}
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '16px 0 3px' }}>{t('home.greeting')}, {firstName} 🙏</p>
        <h1 style={{ fontFamily: T.display, fontWeight: 400, fontSize: 30, lineHeight: 1.08, letterSpacing: '-.02em', margin: 0, color: 'var(--text)' }}>
          Find your <em style={{ fontStyle: 'italic', fontWeight: 500 }}>next</em> plant
        </h1>

        {/* ── Search ────────────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginTop: 16, padding: '13px 14px', background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, boxShadow: '0 1px 2px rgba(20,40,30,.04),0 10px 22px -16px rgba(20,40,30,.22)' }}>
          <button
            type="button"
            onClick={goSearch}
            aria-label="Search plants"
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          >
            <Search size={19} color="#9a9a92" strokeWidth={1.9} />
          </button>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') goSearch() }}
            placeholder="Search plants — Rose, Monstera…"
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontSize: 14.5, color: 'var(--text)', fontFamily: T.body }}
          />
          <button
            type="button"
            onClick={goSearch}
            aria-label="Browse catalogue"
            style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--green-light)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}
          >
            <SlidersHorizontal size={15} color="var(--green-dark)" strokeWidth={2} />
          </button>
        </div>

        {/* ── Zone hero ─────────────────────────────────────────────────────── */}
        <div style={{ position: 'relative', marginTop: 18, padding: 18, borderRadius: 20, background: 'linear-gradient(135deg,#0F6E56,#12855f)', overflow: 'hidden', boxShadow: '0 16px 30px -18px rgba(15,110,86,.7)' }}>
          <LeafMark fill="#fff" size={150} opacity={0.16} right={-26} bottom={-30} />
          <div style={{ position: 'relative' }}>
            <span style={{ font: `700 10px/1 ${T.body}`, letterSpacing: '.13em', color: 'rgba(255,255,255,.75)' }}>YOUR ZONE</span>
            <h2 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 19, lineHeight: 1.2, margin: '9px 0 4px', color: '#fff' }}>{userZone.code} · {userZone.name}</h2>
            <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,.8)', margin: '0 0 14px' }}>{userZone.description} · up to {userZone.maxTemp}°C</p>
            <button
              onClick={() => navigate(`/catalogue/climate/${userZone.code}`)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff', color: 'var(--green-dark)', font: `600 12.5px/1 ${T.body}`, padding: '10px 15px', borderRadius: 99, border: 'none', cursor: 'pointer' }}
            >
              See plants for your weather <ArrowRight size={13} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* ── AI Quick Tools Strip (Signature PlantSaathi Features) ────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 16 }}>
          <button
            onClick={() => navigate('/diagnosis')}
            className="home-lift"
            style={{ background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, padding: '13px 10px', cursor: 'pointer', textAlign: 'left', fontFamily: T.body }}
          >
            <span style={{ width: 34, height: 34, borderRadius: 10, background: '#FDECE8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
              <Stethoscope size={17} color="#C05638" strokeWidth={2} />
            </span>
            <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>AI Doctor</span>
            <span style={{ display: 'block', fontSize: 10.5, color: '#8a8a82', marginTop: 2 }}>Fix sick leaves</span>
          </button>

          <button
            onClick={() => navigate('/identify')}
            className="home-lift"
            style={{ background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, padding: '13px 10px', cursor: 'pointer', textAlign: 'left', fontFamily: T.body }}
          >
            <span style={{ width: 34, height: 34, borderRadius: 10, background: '#E2F4EC', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
              <Camera size={17} color="#0F6E56" strokeWidth={2} />
            </span>
            <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>Identify</span>
            <span style={{ display: 'block', fontSize: 10.5, color: '#8a8a82', marginTop: 2 }}>Snap any plant</span>
          </button>

          <button
            onClick={() => navigate('/light-meter')}
            className="home-lift"
            style={{ background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, padding: '13px 10px', cursor: 'pointer', textAlign: 'left', fontFamily: T.body }}
          >
            <span style={{ width: 34, height: 34, borderRadius: 10, background: '#FDF3DC', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
              <Gauge size={17} color="#B47A1E" strokeWidth={2} />
            </span>
            <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>Light Meter</span>
            <span style={{ display: 'block', fontSize: 10.5, color: '#8a8a82', marginTop: 2 }}>Check room sun</span>
          </button>
        </div>

        {/* ── Plant Encyclopedia entry ──────────────────────────────────────── */}
        <button
          onClick={() => navigate('/encyclopedia')}
          className="home-lift"
          style={{ display: 'flex', alignItems: 'center', gap: '13px', width: '100%', marginTop: '22px', padding: '15px 16px', background: '#fff', border: '1px solid #ecebe4', borderRadius: '18px', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)' }}
        >
          <span style={{ width: '46px', height: '46px', borderRadius: '14px', background: 'var(--green-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Sprout size={24} color="var(--green)" strokeWidth={1.9} />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '16.5px', color: 'var(--green-dark)' }}>Plant Encyclopedia</span>
            <span style={{ display: 'block', fontSize: '12.5px', color: '#8a8a82', marginTop: '1px' }}>Explore 740+ plants with photos</span>
          </span>
          <ChevronRight size={18} color="#b8b8b0" strokeWidth={2} />
        </button>

        {/* ── Explore by climate ────────────────────────────────────────────── */}
        <SectionHead title="Explore by climate" sub="Plants that thrive in your weather" action={`All ${climateZones.length} →`} onAction={() => navigate(`/catalogue/climate/${userZone.code}`)} />
        <div className="home-hs" style={hs}>
          {zoneCards.map((z, i) => {
            const mine = i === 0
            const st   = zoneStyle(z)
            return (
              <button
                key={z.code}
                className="home-lift"
                onClick={() => navigate(`/catalogue/climate/${z.code}`)}
                style={{ flex: 'none', width: 112, padding: 13, borderRadius: 16, textAlign: 'left', cursor: 'pointer', marginRight: 10,
                  background: mine ? 'var(--green-dark)' : '#fff',
                  border: mine ? 'none' : '1px solid #eee',
                  position: 'relative',
                  boxShadow: mine ? '0 12px 24px -16px rgba(15,110,86,.8)' : 'none' }}
              >
                {mine && <span style={{ position: 'absolute', top: 10, right: 10, font: `700 8px/1 ${T.body}`, letterSpacing: '.06em', color: 'var(--green-dark)', background: '#DFF3E8', padding: '3px 6px', borderRadius: 99 }}>YOURS</span>}
                <span style={{ width: 38, height: 38, borderRadius: 11, background: mine ? 'rgba(255,255,255,.16)' : st.tint, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <st.Icon size={20} color={mine ? '#fff' : st.stroke} strokeWidth={1.7} />
                </span>
                <p style={{ font: `700 10px/1 ${T.body}`, color: mine ? 'rgba(255,255,255,.7)' : '#a2a29a', margin: '12px 0 4px' }}>{z.code}</p>
                <p style={{ font: `600 13px/1.25 ${T.body}`, color: mine ? '#fff' : 'var(--text)', margin: 0 }}>{z.name}</p>
                <p style={{ fontSize: 11.5, color: mine ? 'rgba(255,255,255,.75)' : '#8a8a82', margin: '6px 0 0' }}>up to {z.maxTemp}°C</p>
              </button>
            )
          })}
        </div>

        {/* ── Find plants by space ──────────────────────────────────────────── */}
        <h3 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 18, margin: '24px 0 0', color: 'var(--text)', letterSpacing: '-.01em' }}>Find plants by space</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 14 }}>
          {SPACES.map((s) => (
            <button
              key={s.slug}
              className="home-lift"
              onClick={() => navigate(`/catalogue/location/${s.slug}`)}
              style={{ borderRadius: 15, overflow: 'hidden', border: '1px solid #eee', cursor: 'pointer', background: '#fff', padding: 0, textAlign: 'left' }}
            >
              <div style={{ height: 60, background: `linear-gradient(150deg,${s.grad[0]},${s.grad[1]})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.Icon size={24} color={s.stroke} strokeWidth={1.7} />
              </div>
              <p style={{ font: `600 12.5px/1 ${T.body}`, color: 'var(--text)', margin: 0, padding: '9px 11px' }}>{s.label}</p>
            </button>
          ))}
        </div>

        {/* ── Popular families ──────────────────────────────────────────────── */}
        <SectionHead title="Popular families" action="All →" onAction={() => navigate('/plant-families')} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 13 }}>
          {families.map((f, i) => (
            <button
              key={f.slug}
              onClick={() => navigate(`/catalogue/family/${f.slug}`)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: '#fff', border: '1px solid #ece9e5', borderRadius: 99, padding: '8px 13px', cursor: 'pointer' }}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: FAMILY_DOTS[i % FAMILY_DOTS.length] }} />
              <span style={{ font: `600 13px/1 ${T.body}`, color: 'var(--text)' }}>{f.name}</span>
              <span style={{ font: `400 12px/1 ${T.body}`, color: '#a2a29a' }}>{f.count}</span>
            </button>
          ))}
        </div>

        {/* ── Trending now ──────────────────────────────────────────────────── */}
        <SectionHead title="Trending now" action="→" onAction={() => navigate('/catalogue/trending/new-arrival')} />
        <div className="home-hs" style={hs}>
          {TRENDING.map((c) => (
            <button
              key={c.slug}
              className="home-lift"
              onClick={() => navigate(`/catalogue/trending/${c.slug}`)}
              style={{ flex: 'none', width: 148, cursor: 'pointer', marginRight: 12, background: 'none', border: 'none', padding: 0, textAlign: 'left' }}
            >
              <div style={{ position: 'relative', height: 112, borderRadius: 16, overflow: 'hidden', background: `linear-gradient(155deg,${c.grad[0]},${c.grad[1]})` }}>
                <LeafMark fill={c.leaf} size={120} opacity={0.33} />
                <span style={{ position: 'absolute', left: 10, top: 10, font: `700 9px/1 ${T.body}`, letterSpacing: '.06em', color: c.tagFg, background: 'rgba(255,255,255,.78)', padding: '4px 8px', borderRadius: 99 }}>{c.tag}</span>
                <span style={{ position: 'absolute', left: 12, bottom: 11, font: `600 14px/1 ${T.body}`, color: c.textFg }}>{c.label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* ── AI match card ─────────────────────────────────────────────────── */}
        <div style={{ position: 'relative', marginTop: 22, padding: 20, borderRadius: 20, background: 'linear-gradient(135deg,#0F6E56,#1D9E75)', overflow: 'hidden', boxShadow: '0 18px 34px -20px rgba(15,110,86,.75)' }}>
          <LeafMark fill="#fff" size={140} opacity={0.14} right={-24} bottom={-30} />
          <div style={{ position: 'relative' }}>
            <span style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={20} color="#fff" fill="#fff" />
            </span>
            <h3 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 19, margin: '13px 0 5px', color: '#fff' }}>Find plants for your space</h3>
            <p style={{ fontSize: 13, lineHeight: 1.55, color: 'rgba(255,255,255,.85)', margin: '0 0 15px', maxWidth: 250 }}>Let AI match plants to your light, space and how much time you have to care.</p>
            <button
              onClick={() => navigate('/find-plants')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff', color: 'var(--green-dark)', font: `600 13px/1 ${T.body}`, padding: '11px 16px', borderRadius: 99, border: 'none', cursor: 'pointer' }}
            >
              Get my matches <ArrowRight size={13} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* ── Community ─────────────────────────────────────────────────────── */}
        <button
          onClick={() => navigate('/community')}
          style={{ display: 'flex', alignItems: 'center', gap: 13, marginTop: 12, padding: '15px 16px', background: '#fff', border: '1px solid #ecebe4', borderRadius: 18, cursor: 'pointer', width: '100%', textAlign: 'left' }}
        >
          <div style={{ display: 'flex', flex: 'none' }}>
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#CFE0C2', border: '2px solid #f0ede6' }} />
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#E8C9B2', border: '2px solid #f0ede6', marginLeft: -11 }} />
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#C2DEE0', border: '2px solid #f0ede6', marginLeft: -11 }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ font: `600 14px/1.2 ${T.body}`, color: 'var(--text)', margin: '0 0 2px' }}>Community</p>
            <p style={{ fontSize: 12, color: '#8a8a82', margin: 0 }}>See what gardeners in {userZone.code} are growing</p>
          </div>
          <ChevronRight size={18} color="#b8b8b0" strokeWidth={2} style={{ flex: 'none' }} />
        </button>
      </div>

      <BottomNav />
    </div>
  )
}
