import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useStorage } from '../hooks/useStorage.js'
import { useT } from '../i18n/index.jsx'
// v2 "Claude skin" — the Claude tab bar: a frosted white strip with four
// labelled tabs (Home · Garden · Discover · Profile) and one raised action button
// in the middle. In Claude's design that middle slot is a camera "scan" action;
// here it opens a small sheet offering the app's two camera flows —
// Identify a plant and Diagnose a problem — so both live behind one button.
import { C, Icon } from '../skin/kit.jsx'

const TABS = [
  { labelKey: 'nav.home',    path: '/home',      icon: 'home'    },
  { labelKey: 'nav.garden',  path: '/garden',    icon: 'grid'    },
  { scan: true,              icon: 'scan'                        },
  { labelKey: 'nav.discovery', path: '/encyclopedia', icon: 'compass' },
  { labelKey: 'nav.profile', path: '/profile',   icon: 'user'    },
]

export default function BottomNav() {
  const navigate        = useNavigate()
  const { pathname }    = useLocation()
  const { getWishlist } = useStorage()
  const { t }           = useT()
  const wishlistCount   = getWishlist().length

  const [scanOpen, setScanOpen] = useState(false)

  function isActive(path) {
    return pathname === path || pathname.startsWith(path + '/')
  }

  const scanActive = isActive('/identify') || isActive('/diagnosis')

  function go(path) {
    setScanOpen(false)
    navigate(path)
  }

  return (
    <>
      {/* ── Scan sheet: the two camera flows behind the centre button ──────── */}
      {scanOpen && (
        <>
          <div
            onClick={() => setScanOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(19,33,27,0.44)', zIndex: 9998 }}
          />
          <div style={{
            position:     'fixed',
            bottom:       0,
            left:         '50%',
            transform:    'translateX(-50%)',
            width:        '100%',
            maxWidth:     '390px',
            background:   C.white,
            borderRadius: '26px 26px 0 0',
            zIndex:       9999,
            padding:      '10px 18px calc(20px + env(safe-area-inset-bottom, 0px))',
            boxShadow:    '0 -12px 34px rgba(19,33,27,0.16)',
            animation:    'ps-sheet-up .26s cubic-bezier(.22,.9,.3,1) both',
          }}>
            <style>{`
              @keyframes ps-sheet-up { from { transform: translate(-50%, 100%); } to { transform: translate(-50%, 0); } }
              @media (prefers-reduced-motion: reduce) { [style*="ps-sheet-up"] { animation: none !important; } }
            `}</style>

            <div style={{ width: '36px', height: '4px', borderRadius: '2px', background: C.line, margin: '0 auto 16px' }} />

            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '20px', color: C.greenDeep, textAlign: 'center' }}>
              {t('scan.title')}
            </div>
            <div style={{ fontSize: '13.5px', color: C.muted, textAlign: 'center', marginTop: '3px', marginBottom: '18px' }}>
              {t('scan.subtitle')}
            </div>

            {[
              { icon: 'scan',     tint: C.green, path: '/identify',  label: t('scan.identify'), sub: t('scan.identifySub') },
              { icon: 'activity', tint: C.clay,  path: '/diagnosis', label: t('scan.diagnose'), sub: t('scan.diagnoseSub') },
            ].map(opt => (
              <button
                key={opt.path}
                onClick={() => go(opt.path)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '15px 16px', marginBottom: '11px', borderRadius: '18px',
                  background: C.white, border: `1px solid ${C.line}`, cursor: 'pointer',
                  textAlign: 'left', fontFamily: 'var(--font-body)',
                }}
              >
                <span style={{ width: '46px', height: '46px', borderRadius: '14px', background: opt.tint + '1F', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name={opt.icon} size={24} color={opt.tint} stroke={2} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: '15.5px', fontWeight: 800, color: C.ink }}>{opt.label}</span>
                  <span style={{ display: 'block', fontSize: '12.5px', color: C.muted, marginTop: '2px' }}>{opt.sub}</span>
                </span>
                <Icon name="chevron" size={18} color={C.faint} stroke={2} />
              </button>
            ))}

            <button
              onClick={() => setScanOpen(false)}
              style={{ width: '100%', padding: '13px 0', marginTop: '4px', borderRadius: '14px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14.5px', fontWeight: 700, color: C.muted, fontFamily: 'var(--font-body)' }}
            >
              {t('scan.cancel')}
            </button>
          </div>
        </>
      )}

      {/* ── The tab bar ───────────────────────────────────────────────────── */}
      <nav style={{
        position:             'fixed',
        bottom:               0,
        left:                 '50%',
        transform:            'translateX(-50%)',
        width:                '100%',
        maxWidth:             '390px',
        background:           'rgba(255,255,255,0.92)',
        backdropFilter:       'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderTop:            `1px solid ${C.line}`,
        display:              'flex',
        alignItems:           'flex-start',
        justifyContent:       'space-between',
        padding:              '10px 14px 12px',
        paddingBottom:        'calc(12px + env(safe-area-inset-bottom, 0px))',
        zIndex:               202,
      }}>
        {TABS.map((tab, i) => {

          // ── Raised centre action — opens the scan sheet ──────────────────
          if (tab.scan) {
            return (
              <div key="scan" style={{ width: '60px', flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
                <button
                  onClick={() => setScanOpen(v => !v)}
                  aria-label={t('scan.title')}
                  style={{
                    width: '54px', height: '54px', borderRadius: '18px', marginTop: '-22px',
                    background: C.green, border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: `0 8px 18px ${C.green}55, 0 2px 6px rgba(0,0,0,0.12)`,
                    transform: (scanOpen || scanActive) ? 'scale(1.05)' : 'none',
                    transition: 'transform .2s',
                  }}
                >
                  <Icon name={tab.icon} size={26} color="#fff" stroke={2} />
                </button>
              </div>
            )
          }

          // ── Normal labelled tab ──────────────────────────────────────────
          const active    = isActive(tab.path)
          const showBadge = tab.path === '/home' && wishlistCount > 0
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: '4px', padding: '2px 0 0', background: 'none', border: 'none',
                cursor: 'pointer', position: 'relative', fontFamily: 'var(--font-body)',
              }}
            >
              <Icon name={tab.icon} size={23} color={active ? C.green : C.faint} stroke={active ? 2.2 : 1.9} />
              <span style={{ fontSize: '10.5px', fontWeight: active ? 700 : 500, color: active ? C.greenDeep : C.faint, letterSpacing: '0.1px' }}>
                {t(tab.labelKey)}
              </span>
              {showBadge && (
                <span style={{
                  position: 'absolute', top: '-2px', right: '50%', transform: 'translateX(20px)',
                  background: C.clay, color: '#fff', borderRadius: '10px', minWidth: '18px', height: '18px',
                  fontSize: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: '0 5px', pointerEvents: 'none', lineHeight: 1, boxSizing: 'border-box',
                }}>
                  {wishlistCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </>
  )
}
