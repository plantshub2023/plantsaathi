import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStorage } from '../hooks/useStorage.js'
import { daysSince, daysUntilDue, getDueReminders } from '../utils/reminders.js'
import { withSeasonalWatering, wateringSeasonNote } from '../utils/smartWatering.js'
import { calculateHealthScore } from '../utils/healthScore.js'
import { getStreak } from '../utils/gamification.js'
import { useT } from '../i18n/index.jsx'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
// v2 "Claude skin" — this screen stacks two Claude directions, because both are
// about the user's own plants: the "Saathi" conversational companion on top
// (greeting, companion card, garden health, tip of the day) and the "My Garden"
// visual gallery below it. Everything is wired to the app's own plants /
// reminders / health / streak logic — no invented data.
import { C, Icon, PlantGlyph, SproutMark, Reveal, Bar, CountUp } from '../skin/kit.jsx'

// Plant catalog category → a matching potted-plant glyph (used when a plant
// has no photo). Keeps the gallery in one hand-drawn illustration language
// instead of inconsistent system emoji.
const CATEGORY_GLYPH = {
  tropical:  'monstera',
  flowering: 'peacelily',
  succulent: 'succulent',
  herbs:     'basil',
  indoor:    'pothos',
  fruit:     'basil',
  trees:     'fern',
}

// Soft tile wash behind each plant, keyed by category.
const TILE_TINT = {
  tropical:  '#D9EEE4',
  flowering: '#FBEAF1',
  succulent: C.amberSoft,
  herbs:     '#E2F6E9',
  indoor:    C.skySoft,
  fruit:     '#FDF6E3',
  trees:     '#EAF3EC',
}

export default function Garden() {
  usePageTitle('My Garden')
  const navigate = useNavigate()
  const { t } = useT()
  const { getUser, getPlants, getLocations } = useStorage()

  const [filter,     setFilter]     = useState('all')
  const [saathiOpen, setSaathiOpen] = useState(true)

  const user      = getUser()
  const plants    = getPlants()
  const locations = getLocations()
  const month     = new Date().getMonth()
  const zoneCode  = user?.zone || 'Z16'

  // ── Derive a display view per plant (all from the app's own logic) ─────────
  // `level` = how "topped up" the watering is: 1 just watered → 0 fully overdue.
  // It drives the water bar + the thirsty/soon/healthy status, mirroring the
  // Claude gallery card without inventing any new data.
  const view = plants.map(plant => {
    const sp    = withSeasonalWatering(plant, month, zoneCode)
    const w     = sp.reminders?.watering
    const freq  = w && w.frequencyDays > 0 ? w.frequencyDays : 3
    const since = w?.lastCompleted ? daysSince(w.lastCompleted) : Infinity
    const level = w?.enabled ? Math.max(0, Math.min(1, isFinite(since) ? 1 - since / freq : 0)) : 0.5
    const until = w?.enabled ? daysUntilDue(w) : Infinity
    const health = calculateHealthScore(plant)
    const thirsty = getDueReminders(sp).includes('watering') || level < 0.3
    return { plant, level, until, health, thirsty }
  })

  const thirstyList = view.filter(v => v.thirsty)

  const filtered = view.filter(v => {
    if (filter === 'thirsty') return v.thirsty
    if (filter === 'healthy') return v.health.status === 'thriving'
    if (filter.startsWith('loc:')) return v.plant.locationId === filter.slice(4)
    return true
  })

  // Chips: All / Thirsty / Healthy, then one per saved location.
  const chips = [
    { key: 'all',     label: t('garden.all') },
    { key: 'thirsty', label: t('garden.chipThirsty') },
    { key: 'healthy', label: t('garden.chipHealthy') },
    ...locations.map(l => ({ key: `loc:${l.id}`, label: l.name })),
  ]

  // ── Saathi companion — derived from the same data as the gallery ──────────
  const streak     = getStreak()
  const seasonNote = wateringSeasonNote(month, zoneCode)   // { icon, text } or null

  const healthAvg = view.length
    ? Math.round(view.reduce((sum, v) => sum + (v.health.score || 0), 0) / view.length)
    : 0

  const saathiLine =
    plants.length === 0        ? t('saathi.empty')
    : thirstyList.length === 1 ? t('saathi.thirstyOne',  { name: thirstyList[0].plant.name })
    : thirstyList.length > 1   ? t('saathi.thirstyMany', { n: thirstyList.length })
    :                            t('saathi.happy')

  const suggestions = [
    ...(thirstyList[0]
      ? [{ icon: 'drop', tint: C.sky, label: t('saathi.suggWater', { name: thirstyList[0].plant.name }), to: `/care-tips/${thirstyList[0].plant.id}` }]
      : []),
    { icon: 'scan',    tint: C.green, label: t('saathi.suggIdentify'), to: '/identify'    },
    { icon: 'leaf',    tint: C.clay,  label: t('saathi.suggDiagnose'), to: '/diagnosis'   },
    { icon: 'sun',     tint: C.amber, label: t('saathi.suggLight'),    to: '/light-meter' },
    { icon: 'compass', tint: C.green, label: t('saathi.suggFinder'),   to: '/find-plants' },
  ]

  function statusOf(level) {
    if (level < 0.3)  return { color: C.clay,  label: t('garden.chipThirsty') }
    if (level < 0.55) return { color: C.amber, label: t('garden.statusSoon') }
    return { color: C.green, label: t('garden.chipHealthy') }
  }

  function waterLabel(until) {
    if (!isFinite(until))  return t('garden.notWateredYet')
    if (until <= 0)        return t('garden.waterNow')
    if (until === 1)       return t('garden.waterTomorrow')
    return t('garden.waterInDays', { n: until })
  }

  function glyphFor(plant) {
    return CATEGORY_GLYPH[plant.category] || 'monstera'
  }

  const page = {
    minHeight:     '100svh',
    background:    'radial-gradient(120% 80% at 50% -10%, #EAF3EC 0%, #F4F7F4 46%, #EFF2EC 100%)',
    fontFamily:    'var(--font-body)',
    color:         C.ink,
    paddingBottom: '96px',
    position:      'relative',
  }

  return (
    <div style={page}>

      <style>{`
        .ps-scroll::-webkit-scrollbar { display: none; }
        .ps-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        @keyframes ps-breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }
        .ps-breathe { animation: ps-breathe 3.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ps-breathe { animation: none; } }
      `}</style>

      {/* ══ Saathi — header ═════════════════════════════════════════════════ */}
      {/* Right padding clears the globally-fixed NotificationBell (42px @ right:14px). */}
      <div style={{ padding: '20px 62px 16px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: C.muted }}>
            {t('saathi.greeting')}{user?.name ? `, ${user.name}` : ''}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '24px', lineHeight: 1.1, color: C.greenDeep, marginTop: '2px' }}>
            {t('saathi.gardenToday')}
          </div>
        </div>
        {streak > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 13px 8px 11px', borderRadius: '999px', background: C.amberSoft, border: `1px solid ${C.amber}33`, flexShrink: 0 }}>
            <Icon name="flame" size={18} color={C.amber} fill={C.amber} stroke={1.4} />
            <span style={{ fontSize: '14px', fontWeight: 800, color: '#8A6A1E' }}>
              {t('saathi.streakDays', { n: streak })}
            </span>
          </div>
        )}
      </div>

      {/* ══ Saathi — companion card ═════════════════════════════════════════ */}
      {saathiOpen && (
        <div style={{ padding: '0 16px 20px' }}>
          <Reveal delay={40}>
            <div style={{ background: C.green, borderRadius: '26px', padding: '20px', position: 'relative', overflow: 'hidden', boxShadow: `0 14px 30px ${C.green}33` }}>
              <div style={{ position: 'absolute', right: '-20px', top: '-24px', opacity: 0.14 }}>
                <Icon name="sparkle" size={130} color="#fff" stroke={1.2} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
                <div className="ps-breathe" style={{ width: '50px', height: '50px', borderRadius: '999px', background: 'rgba(255,255,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <SproutMark size={34} radius={999} bg="#fff" fg={C.green} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.82)', letterSpacing: '0.3px' }}>
                    {t('saathi.name')}
                  </div>
                  <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
                    {t('saathi.sub')}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '18.5px', fontWeight: 700, color: '#fff', lineHeight: 1.35, marginTop: '16px', position: 'relative' }}>
                {saathiLine}
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '18px', position: 'relative' }}>
                <button
                  onClick={() => navigate(thirstyList[0] ? `/care-tips/${thirstyList[0].plant.id}` : '/add-plant')}
                  style={{ flex: 1, textAlign: 'center', padding: '13px 0', borderRadius: '14px', background: '#fff', color: C.greenDeep, fontSize: '14.5px', fontWeight: 800, border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                >
                  {plants.length ? t('saathi.startCare') : t('saathi.addPlant')}
                </button>
                <button
                  onClick={() => setSaathiOpen(false)}
                  style={{ padding: '13px 20px', borderRadius: '14px', background: 'rgba(255,255,255,0.16)', color: '#fff', fontSize: '14.5px', fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)' }}
                >
                  {t('saathi.later')}
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      )}

      {/* ══ Saathi — quick suggestions ══════════════════════════════════════ */}
      <div className="ps-scroll" style={{ display: 'flex', gap: '9px', overflowX: 'auto', padding: '0 16px 22px' }}>
        {suggestions.map((s, i) => (
          <Reveal key={s.label} delay={200 + i * 70} anim="slide">
            <button
              onClick={() => navigate(s.to)}
              style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px 10px 11px', borderRadius: '999px', background: C.white, border: `1px solid ${C.line}`, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
            >
              <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: s.tint + '1F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={s.icon} size={16} color={s.tint} stroke={2} />
              </span>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: C.ink, whiteSpace: 'nowrap' }}>{s.label}</span>
            </button>
          </Reveal>
        ))}
        <div style={{ width: '4px', flexShrink: 0 }} />
      </div>

      {/* ══ Saathi — garden health ══════════════════════════════════════════ */}
      {plants.length > 0 && (
        <div style={{ padding: '0 16px 20px' }}>
          <Reveal delay={380}>
            <div style={{ background: C.white, borderRadius: '22px', padding: '18px', border: `1px solid ${C.line}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <span style={{ width: '34px', height: '34px', borderRadius: '10px', background: C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="activity" size={19} color={C.green} stroke={2} />
                  </span>
                  <span style={{ fontSize: '15.5px', fontWeight: 800, color: C.greenDeep }}>{t('saathi.gardenHealth')}</span>
                </div>
                <div style={{ fontSize: '22px', fontWeight: 800, color: C.green }}>
                  <CountUp to={healthAvg} delay={380} />%
                </div>
              </div>
              <Bar value={healthAvg / 100} color={C.green} track={C.greenSoft} height={9} delay={420} />
              <div style={{ fontSize: '12.5px', color: C.muted, fontWeight: 500, marginTop: '11px' }}>
                {t('saathi.healthNote', { n: plants.length })}
              </div>
            </div>
          </Reveal>
        </div>
      )}

      {/* ══ Saathi — tip of the day ═════════════════════════════════════════ */}
      {seasonNote && (
        <div style={{ padding: '0 16px 24px' }}>
          <Reveal delay={460}>
            <div style={{ background: C.amberSoft, borderRadius: '22px', padding: '18px', display: 'flex', gap: '14px', alignItems: 'center', border: `1px solid ${C.amber}22` }}>
              <span style={{ width: '44px', height: '44px', borderRadius: '13px', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name="sun" size={24} color={C.amber} stroke={2} />
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: C.amber, letterSpacing: '0.3px' }}>
                  {t('saathi.tipOfDay')}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#7A5E1A', marginTop: '3px', lineHeight: 1.4 }}>
                  {seasonNote.text}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      )}

      {/* ══ My plants — the Claude "My Garden" gallery ══════════════════════ */}
      <div style={{ padding: '0 16px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ fontSize: '16.5px', fontWeight: 800, color: C.ink }}>
          {t('garden.myPlants')}
          <span style={{ color: C.muted, fontWeight: 700 }}> · {plants.length}</span>
        </div>
        <button
          onClick={() => navigate('/catalogue/search')}
          aria-label="Search"
          style={{ width: '38px', height: '38px', borderRadius: '13px', background: C.white, border: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
        >
          <Icon name="search" size={19} color={C.greenDeep} />
        </button>
      </div>

      {/* ── Filter chips ───────────────────────────────────────────────────── */}
      {plants.length > 0 && (
        <div className="ps-scroll" style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '0 16px 16px' }}>
          {chips.map(c => {
            const active = filter === c.key
            return (
              <button
                key={c.key}
                onClick={() => setFilter(c.key)}
                style={{
                  flexShrink: 0, padding: '8px 16px', borderRadius: '999px',
                  fontSize: '13.5px', fontWeight: 700, cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                  background: active ? C.green : C.white,
                  color: active ? '#fff' : C.body,
                  border: `1px solid ${active ? C.green : C.line}`,
                  transition: 'all .2s',
                }}
              >
                {c.label}
              </button>
            )
          })}
        </div>
      )}

      {/* The standalone "N plants are thirsty" alert that used to sit here has
          been removed: the Saathi card above already names the thirsty plants,
          so the page was saying the same thing twice. Per-plant thirst still
          shows on each card's status pill and water bar. */}

      {/* ── Plant gallery ──────────────────────────────────────────────────── */}
      {plants.length === 0 ? (
        <div style={{ padding: '0 16px' }}>
          <Reveal>
            <div style={{ background: C.white, borderRadius: '20px', padding: '44px 24px', textAlign: 'center', border: `1px solid ${C.line}` }}>
              <div style={{ display: 'inline-flex', marginBottom: '14px' }}>
                <PlantGlyph name="monstera" size={64} color={C.greenMid} />
              </div>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '19px', color: C.greenDeep, margin: '0 0 8px' }}>
                {t('garden.emptyTitle')}
              </p>
              <p style={{ fontSize: '14px', color: C.muted, margin: '0 0 24px', lineHeight: 1.5 }}>
                {t('garden.emptySubtitle')}
              </p>
              <button
                onClick={() => navigate('/add-plant')}
                style={{ padding: '13px 30px', background: C.green, color: '#fff', border: 'none', borderRadius: '14px', fontSize: '15px', fontWeight: 700, fontFamily: 'var(--font-body)', cursor: 'pointer' }}
              >
                {t('garden.addPlant')}
              </button>
            </div>
          </Reveal>
        </div>
      ) : (
        <div style={{ padding: '0 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {filtered.map((v, i) => {
            const { plant, level, until } = v
            const st       = statusOf(level)
            const tileBg   = TILE_TINT[plant.category] || C.greenSoft
            const room     = plant.locationId
              ? (locations.find(l => l.id === plant.locationId)?.name || plant.room)
              : plant.room
            return (
              <Reveal key={plant.id} delay={80 + i * 70} anim="pop">
                <div
                  onClick={() => navigate(`/care-tips/${plant.id}`)}
                  style={{ background: C.white, borderRadius: '20px', padding: '12px', border: `1px solid ${C.line}`, cursor: 'pointer' }}
                >
                  {/* Photo / glyph tile */}
                  <div style={{ height: '116px', borderRadius: '14px', background: plant.photo ? '#111' : tileBg, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                    {plant.photo
                      ? <img src={plant.photo} alt={plant.name} style={{ width: '100%', height: '116px', objectFit: 'cover', display: 'block' }} />
                      : <PlantGlyph name={glyphFor(plant)} size={62} color={C.greenMid} />}
                    <div style={{ position: 'absolute', top: '9px', right: '9px', display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.88)', padding: '3px 8px 3px 6px', borderRadius: '999px' }}>
                      <span style={{ width: '7px', height: '7px', borderRadius: '4px', background: st.color }} />
                      <span style={{ fontSize: '10px', fontWeight: 700, color: C.body }}>{st.label}</span>
                    </div>
                  </div>

                  {/* Name + room */}
                  <div style={{ fontSize: '15.5px', fontWeight: 800, color: C.ink, marginTop: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {plant.name}
                  </div>
                  {room && (
                    <div style={{ fontSize: '12px', color: C.muted, fontWeight: 500, marginTop: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {room}
                    </div>
                  )}

                  {/* Water level */}
                  <div style={{ marginTop: '11px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Icon name="drop" size={15} color={st.color} stroke={2} />
                    <div style={{ flex: 1 }}>
                      <Bar value={level} color={st.color} track={C.line} height={6} delay={200 + i * 60} />
                    </div>
                  </div>
                  <div style={{ fontSize: '11.5px', color: C.muted, fontWeight: 600, marginTop: '7px' }}>
                    {waterLabel(until)}
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      )}

      {/* ── Add-plant FAB ──────────────────────────────────────────────────── */}
      <button
        onClick={() => navigate('/add-plant')}
        aria-label={t('garden.addPlant')}
        className="ps-pop"
        style={{
          position: 'fixed', bottom: '96px', right: 'max(16px, calc(50% - 179px))',
          width: '58px', height: '58px', borderRadius: '20px', background: C.green,
          border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 10px 24px ${C.green}55, 0 2px 6px rgba(0,0,0,0.12)`, zIndex: 50,
        }}
      >
        <Icon name="plus" size={28} color="#fff" stroke={2.4} />
      </button>

      <BottomNav />
    </div>
  )
}
