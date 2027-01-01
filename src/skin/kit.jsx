/* ============================================================================
 * PlantSaathi — Skin Kit (v2 "Claude skin")
 * ----------------------------------------------------------------------------
 * The shared visual layer for the v2 redesign. Ported/adapted from the Claude
 * design canvas (home-kit.jsx) into a real ES module for the app.
 *
 * WHAT lives here (and WHY it is one file):
 *   - C            → the disciplined palette (green + clay/amber/sky accents).
 *                    Keeping every colour in one object is what makes the whole
 *                    app read as ONE brand instead of the old scattered
 *                    green/purple/amber gradients.
 *   - Icon         → hand-drawn 24-grid line icons (replace emojis in key UI).
 *   - PlantGlyph   → potted-plant foliage glyphs (replace plant emojis).
 *   - SproutMark   → the brand sprout logo mark.
 *   - Reveal/Ring/Bar/CountUp → the entrance + progress motion primitives.
 *
 * IMPORTANT — this is a SKIN only. It carries NO app logic, NO storage, NO
 * data. Screens keep their own brains (weather, reminders, health score); they
 * just import these pieces to LOOK like the Claude design.
 *
 * Fonts: intentionally font-agnostic. We inherit the app's existing pairing
 * (Fraunces display + DM Sans body via --font-display / --font-body) so the
 * app keeps its own personality — we only borrow Claude's colour + shape + motion.
 * ==========================================================================*/

import { useState, useEffect } from 'react'

// ── Palette ─────────────────────────────────────────────────────────────────
// Primary green is #1D9E75 — the SAME green the app already uses, so this
// slots in without a brand shift. Everything else is a soft, low-saturation
// companion so cards feel calm, not loud.
export const C = {
  green:      '#1D9E75',
  greenDeep:  '#0E3B2C',
  greenMid:   '#157A59',
  greenSoft:  '#E7F3EC',
  greenSoft2: '#DCEFE3',
  ink:        '#13211B',
  body:       '#46544D',
  muted:      '#8B978F',
  faint:      '#AEB8B2',
  line:       '#EAEFEB',
  bg:         '#F4F7F4',
  white:      '#FFFFFF',
  clay:       '#D9794E',   // "thirsty" / attention — warm, not alarming
  claySoft:   '#FAEEE7',
  sky:        '#3E9FC4',   // water / humidity
  skySoft:    '#E7F1F6',
  amber:      '#D9A33A',   // light / sun / streak
  amberSoft:  '#FAF3E1',
}

// ── One-time CSS injection (keyframes + reduced-motion) ─────────────────────
// Guarded by id so re-imports across screens never double-inject. Every
// entrance animation is disabled under prefers-reduced-motion.
if (typeof document !== 'undefined' && !document.getElementById('ps-skin-styles')) {
  const s = document.createElement('style')
  s.id = 'ps-skin-styles'
  s.textContent = `
@keyframes psRise   { from { opacity:0; transform:translateY(12px);} to { opacity:1; transform:none; } }
@keyframes psPop    { 0% { opacity:0; transform:scale(.82);} 60% { transform:scale(1.03);} 100% { opacity:1; transform:scale(1);} }
@keyframes psSlide  { from { opacity:0; transform:translateX(16px);} to { opacity:1; transform:none; } }
@keyframes psBreathe{ 0%,100% { transform:scale(1);} 50% { transform:scale(1.045);} }
@keyframes psFloat  { 0%,100% { transform:translateY(0) rotate(0);} 50% { transform:translateY(-5px) rotate(2deg);} }
.ps-rise   { animation: psRise   .55s cubic-bezier(.22,.72,.3,1) both; }
.ps-pop    { animation: psPop    .5s  cubic-bezier(.34,1.56,.64,1) both; }
.ps-slide  { animation: psSlide  .5s  cubic-bezier(.22,.72,.3,1) both; }
.ps-breathe{ animation: psBreathe 4.2s ease-in-out infinite; }
.ps-float  { animation: psFloat  6s   ease-in-out infinite; }
.ps-scroll::-webkit-scrollbar { display:none; }
.ps-scroll { scrollbar-width:none; }
@media (prefers-reduced-motion: reduce) {
  .ps-rise,.ps-pop,.ps-slide,.ps-breathe,.ps-float { animation:none !important; opacity:1 !important; transform:none !important; }
}
`
  document.head.appendChild(s)
}

// ── useMounted: flip true shortly after mount (drives ring/bar fill) ─────────
export function useMounted(delay = 60) {
  const [m, setM] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setM(true), delay)
    return () => clearTimeout(t)
  }, [])
  return m
}

// ── Reveal: staggered entrance wrapper ──────────────────────────────────────
// anim = 'rise' | 'pop' | 'slide'. delay in ms drives the stagger.
export function Reveal({ children, delay = 0, anim = 'rise', style }) {
  return (
    <div className={`ps-${anim}`} style={{ animationDelay: `${delay}ms`, ...style }}>
      {children}
    </div>
  )
}

// ── Line icons (24 grid) ────────────────────────────────────────────────────
// Reminder-type mapping used across the app:
//   watering→drop  misting→mist  fertilizing→nutrient
//   rotating→rotate  pruning→scissors  repotting→repot
const ICONS = {
  home: (<><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" /></>),
  grid: (<><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" /></>),
  compass: (<><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5 13.6 13.6 8.5 15.5 10.4 10.4Z" /></>),
  user: (<><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c0-3.8 3.4-5.8 7.5-5.8s7.5 2 7.5 5.8" /></>),
  bell: (<><path d="M6 9.5a6 6 0 0 1 12 0c0 4.5 2 5.5 2 5.5H4s2-1 2-5.5Z" /><path d="M10 19.5a2 2 0 0 0 4 0" /></>),
  drop: <path d="M12 3.4C12 3.4 6 9.8 6 14.4a6 6 0 0 0 12 0C18 9.8 12 3.4 12 3.4Z" />,
  mist: (<><path d="M7 5.5c0 0-2 2-2 3.3a2 2 0 0 0 4 0C9 7.5 7 5.5 7 5.5Z" /><path d="M17 5.5c0 0-2 2-2 3.3a2 2 0 0 0 4 0C19 7.5 17 5.5 17 5.5Z" /><path d="M12 11.5c0 0-2.3 2.3-2.3 3.7a2.3 2.3 0 0 0 4.6 0C14.3 13.8 12 11.5 12 11.5Z" /></>),
  sun: (<><circle cx="12" cy="12" r="3.8" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" /></>),
  rotate: (<><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3.5v4h-4" /></>),
  nutrient: (<><path d="M12 3.6c0 0-5 5-5 9a5 5 0 0 0 10 0C17 8.6 12 3.6 12 3.6Z" /><path d="M12 9.5v5M9.5 12h5" /></>),
  scissors: (<><circle cx="6" cy="6" r="2.6" /><circle cx="6" cy="18" r="2.6" /><path d="M8.2 7.8 20 18M8.2 16.2 20 6" /></>),
  repot: (<><path d="M6 12h12l-1.6 7.5a1 1 0 0 1-1 .5H8.6a1 1 0 0 1-1-.5Z" /><path d="M5 12h14" /><path d="M12 8.5c0-2 1.5-3.5 3.5-3.5C15.5 7 14 8.5 12 8.5Z" /><path d="M12 8.5C12 6.5 10.5 5 8.5 5 8.5 7 10 8.5 12 8.5Z" /></>),
  scan: (<><path d="M4 8.5V6a2 2 0 0 1 2-2h2.5" /><path d="M15.5 4H18a2 2 0 0 1 2 2v2.5" /><path d="M20 15.5V18a2 2 0 0 1-2 2h-2.5" /><path d="M8.5 20H6a2 2 0 0 1-2-2v-2.5" /><circle cx="12" cy="12" r="3" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></>),
  chevron: <path d="m9 5.5 6.5 6.5L9 18.5" />,
  check: <path d="m5 12.5 4.5 4.6L19 7.2" />,
  flame: <path d="M12.5 3c.8 3.6 4.5 4.8 4.5 8.7a5 5 0 0 1-10 0c0-1.8.8-2.8.8-2.8.5 1.6 2.2 2.1 2.2 2.1-.2-3 .5-5.2 2.5-8Z" />,
  activity: <path d="M3 12h4l2.5 7 4-15 2.5 8H21" />,
  clock: (<><circle cx="12" cy="12" r="8.2" /><path d="M12 7.5V12l3 2" /></>),
  wind: (<><path d="M3 8h11a3 3 0 1 0-3-3" /><path d="M3 12h16a3 3 0 1 1-3 3" /><path d="M3 16h9a2.5 2.5 0 1 1-2.5 2.5" /></>),
  arrowRight: <path d="M5 12h13.5M13 6l6 6-6 6" />,
  leaf: (<><path d="M5 19c0-7.5 6-13.5 14-13.5C19 13 13 19 5 19Z" /><path d="M5.5 18.5C9 14.5 13 11.5 17.5 9.5" /></>),
  sparkle: <path d="M12 3.5c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6Z" />,
}

export function Icon({ name, size = 24, color = 'currentColor', stroke = 1.9, fill = 'none', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color}
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
      {ICONS[name] || null}
    </svg>
  )
}

// ── Plant glyphs (potted, varied foliage) ───────────────────────────────────
const POT = (<>
  <path d="M15 36 L33 36 L30.5 49 Q30 51 28 51 L20 51 Q18 51 17.5 49 Z" />
  <path d="M13.5 36 L34.5 36" />
</>)

const FOLIAGE = {
  monstera: (<><path d="M24 36 C24 28 19 23 12 22 C11 29 16 35 24 36 Z" /><path d="M24 36 C24 28 29 23 36 22 C37 29 32 35 24 36 Z" /><path d="M24 36 C24 26 24 18 24 14" /></>),
  snake:    (<><path d="M24 36 C24 24 24 16 24 8" /><path d="M19 36 C18 26 17 20 18 12" /><path d="M29 36 C30 26 31 21 30 14" /><path d="M15 36 C15 29 14 24 13 19" /></>),
  succulent:(<><path d="M24 36 L24 27" /><path d="M24 34 L17 29" /><path d="M24 34 L31 29" /><path d="M24 35 L14 33" /><path d="M24 35 L34 33" /><path d="M24 33 L20 26" /><path d="M24 33 L28 26" /></>),
  fern:     (<><path d="M24 36 C24 26 24 19 24 13" /><path d="M24 33 C20 28 16 25 11 23" /><path d="M24 33 C28 28 32 25 37 23" /><path d="M24 28 C21 25 18 23 15 22" /><path d="M24 28 C27 25 30 23 33 22" /></>),
  pothos:   (<><path d="M24 36 C24 29 21 25 16 24" /><path d="M24 36 C24 29 27 25 32 24" /><path d="M16 38 C12 40 11 44 13 47" /><path d="M32 38 C36 40 37 44 35 47" /></>),
  cactus:   (<><path d="M21 36 L21 22 Q21 18 24 18 Q27 18 27 22 L27 36" /><path d="M27 30 Q31 30 31 26 L31 23" /><path d="M21 32 Q17 32 17 28 L17 25" /></>),
  basil:    (<><path d="M24 36 L24 16" /><path d="M24 16 C21 19 21 22 24 25 C27 22 27 19 24 16 Z" /><path d="M24 24 C20 22 16 23 13 26 C16 29 21 29 24 27 Z" /><path d="M24 24 C28 22 32 23 35 26 C32 29 27 29 24 27 Z" /></>),
  peacelily:(<><path d="M24 36 C18 31 15 24 16 17 C22 19 25 26 24 36 Z" /><path d="M24 36 C30 31 33 24 32 17 C26 19 23 26 24 36 Z" /><path d="M24 26 C22 22 24 17 27 16 C28 19 27 24 24 26 Z" /></>),
}

// Fallback keeps any unknown glyph name rendering *something* leafy.
export function PlantGlyph({ name = 'monstera', size = 48, color = C.green, stroke = 2.1 }) {
  return (
    <svg width={size} height={(size * 56) / 48} viewBox="0 0 48 56" fill="none"
      stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {FOLIAGE[name] || FOLIAGE.monstera}
      {POT}
    </svg>
  )
}

export const GLYPH_NAMES = Object.keys(FOLIAGE)

// ── Sprout logo mark ────────────────────────────────────────────────────────
export function SproutMark({ size = 28, fg = '#fff', bg = C.green, radius }) {
  const r = radius != null ? radius : 256 * 0.22
  return (
    <svg width={size} height={size} viewBox="0 0 256 256">
      <rect width="256" height="256" rx={r} ry={r} fill={bg} />
      <path d="M128 178 C 84 178, 56 150, 56 104 C 56 92, 60 80, 66 72 C 108 80, 128 120, 128 178 Z" fill={fg} />
      <path d="M128 178 C 172 178, 200 150, 200 104 C 200 92, 196 80, 190 72 C 148 80, 128 120, 128 178 Z" fill={fg} />
      <rect x="122" y="172" width="12" height="20" rx="6" fill={fg} />
      <circle cx="128" cy="200" r="14" fill={fg} />
    </svg>
  )
}

// ── Animated progress ring ──────────────────────────────────────────────────
export function Ring({ value, max = 5, size = 92, stroke = 9, color = '#fff',
  track = 'rgba(255,255,255,0.28)', children }) {
  const m = useMounted(220)
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(1, max ? value / max : 0))
  const offset = m ? circ * (1 - pct) : circ
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.3,.8,.3,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  )
}

// ── Animated fill bar ───────────────────────────────────────────────────────
export function Bar({ value = 0.5, color = C.green, track = C.line, height = 6, delay = 200 }) {
  const m = useMounted(delay)
  return (
    <div style={{ height, borderRadius: 999, background: track, overflow: 'hidden', width: '100%' }}>
      <div style={{ height: '100%', borderRadius: 999, background: color,
        width: m ? `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` : '0%',
        transition: 'width 1.1s cubic-bezier(.3,.8,.3,1)' }} />
    </div>
  )
}

// ── Count-up number ─────────────────────────────────────────────────────────
export function CountUp({ to = 0, dur = 1100, delay = 250 }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf, start
    const t = setTimeout(() => {
      const step = (ts) => {
        if (!start) start = ts
        const p = Math.min(1, (ts - start) / dur)
        const eased = 1 - Math.pow(1 - p, 3)
        setN(Math.round(eased * to))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, delay)
    return () => { clearTimeout(t); cancelAnimationFrame(raf) }
  }, [to])
  return <>{n}</>
}
