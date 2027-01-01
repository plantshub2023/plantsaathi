import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStorage } from '../hooks/useStorage'
import { toDateKey } from '../utils/reminders.js'
import { getZoneDetails } from '../data/zones'
import { isLoggedIn, getAuthEmail, logout } from '../utils/cloudSync.js'
import { getLevel, getStreak, getBadges } from '../utils/gamification.js'
import { useT } from '../i18n/index.jsx'
import {
  isPushSupported, notificationPermission, isSubscribed,
  enablePush, disablePush,
} from '../utils/pushNotifications.js'
import BottomNav from '../components/BottomNav'
import CareCalendar from '../components/CareCalendar.jsx'
import usePageTitle from '../hooks/usePageTitle'

export default function Profile() {
  usePageTitle('Profile')
  const navigate   = useNavigate()
  const { t, lang, setLang, languages } = useT()
  const { getUser, saveUser, getPlants, getWishlist } = useStorage()
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [locationSheetOpen, setLocationSheetOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const loggedIn  = isLoggedIn()
  const authEmail = getAuthEmail()

  // ── Push notifications ────────────────────────────────────────────
  const pushSupported = isPushSupported()
  const [pushOn,      setPushOn]      = useState(false)
  const [pushBusy,    setPushBusy]    = useState(false)
  const [pushError,   setPushError]   = useState('')
  const [permDenied,  setPermDenied]  = useState(false)

  useEffect(() => {
    if (!pushSupported) return
    setPermDenied(notificationPermission() === 'denied')
    isSubscribed().then(setPushOn)
  }, [pushSupported])

  async function handleTogglePush() {
    setPushError('')
    setPushBusy(true)
    try {
      if (pushOn) {
        await disablePush()
        setPushOn(false)
      } else {
        await enablePush()
        setPushOn(true)
        setPermDenied(false)
      }
    } catch (err) {
      setPushError(err.message || 'Could not change notification setting')
      if (notificationPermission() === 'denied') setPermDenied(true)
    } finally {
      setPushBusy(false)
    }
  }

  async function handleSignOut() {
    setSigningOut(true)
    await logout()
    // Local data stays on the device (guest mode). Reload so the
    // signed-out state propagates everywhere.
    navigate('/garden', { replace: true })
    window.location.reload()
  }

  // "Clear cached detection & retry GPS" — wipes every bit of location
  // state we own (saved per-placeName zone lookups + the lat/lon
  // memoised on the user object) and then re-runs the GPS confirmation
  // flow. Does NOT clear the browser/OS WiFi-geolocation cache (no JS
  // API exists for that) — but removes any of OUR state from the
  // equation so the user can see exactly what fresh detection returns.
  function clearCachedAndRetry() {
    setLocationSheetOpen(false)
    localStorage.removeItem('customLocations_v2')
    const u = getUser()
    if (u) {
      const { lat, lon, ...rest } = u
      saveUser(rest)
    }
    navigate('/onboarding', { state: { startStep: 2, autoDetect: true } })
  }

  const user     = getUser()
  const plants   = getPlants()
  const wishlist = getWishlist()

  if (!user) { navigate('/onboarding', { replace: true }); return null }

  const zone     = getZoneDetails(user.zone)
  const initials = (user.name || '?').charAt(0).toUpperCase()

  // ─── Stats helpers ─────────────────────────────────────────────────────────
  const now          = Date.now()
  const todayKey     = toDateKey(new Date())
  const wateredToday = plants.filter(
    p => p.reminders?.watering?.lastCompleted === todayKey
  ).length

  const daysTogether = user.joinedDate
    ? Math.max(1, Math.floor((now - new Date(user.joinedDate).getTime()) / (1000 * 60 * 60 * 24)))
    : 1

  // ─── Gamification ──────────────────────────────────────────────────────────
  const level        = getLevel(plants)
  const streak       = getStreak()
  const badges       = getBadges(plants)
  const earnedBadges = badges.filter(b => b.earned).length

  // ─── Styles ────────────────────────────────────────────────────────────────
  const page = {
    minHeight:   '100svh',
    paddingBottom: '88px',
    background:  'var(--cream)',
    fontFamily:  'var(--font-body)',
    color:       'var(--text)',
  }

  const section = {
    padding: '0 20px 28px',
  }

  const sectionTitle = {
    fontFamily:    'var(--font-display)',
    fontWeight:    500,
    fontSize:      '18px',
    color:         'var(--text)',
    margin:        '0 0 14px',
  }

  const card = {
    background:   '#fff',
    border:       '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    overflow:     'hidden',
  }

  return (
    <div style={page}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{
        padding:      '56px 20px 20px',
        background:   'var(--cream)',
        borderBottom: '1px solid var(--border)',
      }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 500,
          fontSize:   '28px',
          margin:     0,
          color:      'var(--text)',
        }}>
          {t('profile.title')}
        </h1>
      </div>

      {/* ── Wishlist link ──────────────────────────────────────────────────── */}
      <div style={{ padding: '24px 20px 0' }}>
        <button
          onClick={() => navigate('/wishlist')}
          style={{
            width:          '100%',
            background:     '#fff',
            border:         '1px solid var(--border)',
            borderRadius:   '12px',
            padding:        '14px 16px',
            display:        'flex',
            justifyContent: 'space-between',
            alignItems:     'center',
            marginBottom:   '8px',
            cursor:         'pointer',
            fontFamily:     'var(--font-body)',
          }}
        >
          <span style={{ fontSize: '15px', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>❤️</span> {t('profile.myWishlist')}
          </span>
          <span style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: '#888' }}>
              {wishlist.length} {wishlist.length === 1 ? t('garden.plant') : t('garden.plants')}
            </span>
            <span style={{ fontSize: '16px', color: '#aaa', marginLeft: '4px' }}>→</span>
          </span>
        </button>

        {/* ── Account (sign in / out) ──────────────────────────────── */}
        {loggedIn ? (
          <div style={{
            width: '100%', background: '#fff', border: '1px solid var(--border)',
            borderRadius: '12px', padding: '14px 16px', marginBottom: '8px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            fontFamily: 'var(--font-body)',
          }}>
            <span style={{ minWidth: 0 }}>
              <span style={{ fontSize: '12px', color: 'var(--muted)', display: 'block' }}>{t('profile.signedIn')}</span>
              <span style={{ fontSize: '14px', color: 'var(--text)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block', maxWidth: '180px' }}>
                {authEmail}
              </span>
            </span>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              style={{
                background: 'transparent', border: '1.5px solid #DC2626', color: '#DC2626',
                borderRadius: '10px', padding: '8px 14px', fontSize: '13px', fontWeight: 500,
                fontFamily: 'var(--font-body)', cursor: signingOut ? 'not-allowed' : 'pointer', flexShrink: 0,
              }}
            >
              {signingOut ? '…' : t('profile.signOut')}
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            style={{
              width: '100%', background: 'var(--green-light)', border: '1.5px solid var(--green)',
              borderRadius: '12px', padding: '14px 16px', marginBottom: '8px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              cursor: 'pointer', fontFamily: 'var(--font-body)',
            }}
          >
            <span style={{ fontSize: '15px', color: 'var(--green-dark)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>☁️</span> {t('profile.signInToSync')}
            </span>
            <span style={{ fontSize: '16px', color: 'var(--green)' }}>→</span>
          </button>
        )}

        {/* ── Push notifications toggle ─────────────────────────────── */}
        {pushSupported && (
          <div style={{
            width: '100%', background: '#fff', border: '1px solid var(--border)',
            borderRadius: '12px', padding: '14px 16px', marginBottom: '8px',
            fontFamily: 'var(--font-body)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ minWidth: 0, paddingRight: '12px' }}>
                <span style={{ fontSize: '14px', color: 'var(--text)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  🔔 {t('profile.careReminders')}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginTop: '2px', lineHeight: 1.4 }}>
                  {!loggedIn
                    ? t('profile.pushSignInFirst')
                    : permDenied
                      ? t('profile.pushBlocked')
                      : pushOn
                        ? t('profile.pushOn')
                        : t('profile.pushOff')}
                </span>
              </span>

              {/* Toggle switch (disabled until signed in / if denied) */}
              <button
                onClick={handleTogglePush}
                disabled={!loggedIn || permDenied || pushBusy}
                aria-label="Toggle care reminders"
                style={{
                  position: 'relative', flexShrink: 0,
                  width: '46px', height: '26px', borderRadius: '13px', border: 'none',
                  background: pushOn ? 'var(--green)' : 'var(--border)',
                  cursor: (!loggedIn || permDenied || pushBusy) ? 'not-allowed' : 'pointer',
                  opacity: (!loggedIn || permDenied) ? 0.5 : 1,
                  transition: 'background 0.2s',
                }}
              >
                <span style={{
                  position: 'absolute', top: '3px', left: pushOn ? '23px' : '3px',
                  width: '20px', height: '20px', borderRadius: '50%', background: '#fff',
                  transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }} />
              </button>
            </div>

            {pushError && (
              <div style={{ fontSize: '12px', color: '#DC2626', marginTop: '8px' }}>
                {pushError}
              </div>
            )}
          </div>
        )}

        {/* ── Language switch ───────────────────────────────────────── */}
        <div style={{
          width: '100%', background: '#fff', border: '1px solid var(--border)',
          borderRadius: '12px', padding: '14px 16px', marginBottom: '8px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          fontFamily: 'var(--font-body)',
        }}>
          <span style={{ fontSize: '14px', color: 'var(--text)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
            🌐 {t('profile.language')}
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            {languages.map(l => {
              const active = l.code === lang
              return (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  style={{
                    padding:      '7px 14px',
                    borderRadius: '99px',
                    border:       active ? '1.5px solid var(--green)' : '1.5px solid var(--border)',
                    background:   active ? 'var(--green)' : '#fff',
                    color:        active ? '#fff' : 'var(--text)',
                    fontSize:     '13px',
                    fontWeight:   500,
                    fontFamily:   'var(--font-body)',
                    cursor:       'pointer',
                  }}
                >
                  {l.native}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── User Card ──────────────────────────────────────────────────────── */}
      <div style={{ ...section, paddingTop: '24px' }}>
        <div style={{
          ...card,
          padding:    '24px 20px',
          display:    'flex',
          alignItems: 'center',
          gap:        '18px',
        }}>
          {/* Avatar */}
          <div style={{
            width:          '64px',
            height:         '64px',
            borderRadius:   '50%',
            background:     'var(--green)',
            color:          '#fff',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            fontSize:       '26px',
            fontWeight:     600,
            fontFamily:     'var(--font-display)',
            flexShrink:     0,
          }}>
            {initials}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontFamily:   'var(--font-display)',
              fontWeight:   500,
              fontSize:     '22px',
              margin:       '0 0 2px',
              color:        'var(--text)',
              overflow:     'hidden',
              textOverflow: 'ellipsis',
              whiteSpace:   'nowrap',
            }}>
              {user.name}
            </p>
            <p style={{
              fontSize: '14px',
              color:    'var(--muted)',
              margin:   '0 0 10px',
            }}>
              {user.city}
            </p>
            {/* Zone pill */}
            <span style={{
              display:      'inline-flex',
              alignItems:   'center',
              gap:          '5px',
              background:   'var(--green-light)',
              color:        'var(--green-dark)',
              fontSize:     '12px',
              fontWeight:   500,
              padding:      '4px 10px',
              borderRadius: '99px',
            }}>
              {user.zone} · {user.zoneName}
            </span>

            {/* Update Location — opens a sheet that offers GPS or
                manual. Single entry point keeps the profile UX
                uncluttered; the sheet routes each option to the
                appropriate onboarding-step-2 path. */}
            <div>
              <button
                onClick={() => setLocationSheetOpen(true)}
                style={{
                  background:   'transparent',
                  border:       '1.5px solid var(--border)',
                  color:        'var(--text)',
                  borderRadius: 'var(--radius)',
                  padding:      '8px 14px',
                  fontSize:     '13px',
                  fontFamily:   'var(--font-body)',
                  cursor:       'pointer',
                  marginTop:    '8px',
                }}
              >
                📍 {t('profile.updateLocation')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats Row ──────────────────────────────────────────────────────── */}
      <div style={{ ...section, paddingTop: 0 }}>
        <div style={{
          display:             'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap:                 '10px',
        }}>
          {[
            { icon: '🌱', value: plants.length,  label: t('profile.totalPlants'),  onClick: undefined                    },
            { icon: '💧', value: wateredToday,   label: t('profile.wateredToday'), onClick: undefined                    },
            { icon: '📅', value: daysTogether,   label: t('profile.daysTogether'), onClick: () => setCalendarOpen(true)  },
          ].map(({ icon, value, label, onClick }) => (
            <div key={label} onClick={onClick} style={{
              ...card,
              padding:   '16px 10px',
              textAlign: 'center',
              cursor:    onClick ? 'pointer' : 'default',
            }}>
              <div style={{ fontSize: '22px', marginBottom: '4px' }}>{icon}</div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize:   '22px',
                color:      'var(--text)',
                lineHeight: 1,
              }}>
                {value}
              </div>
              <div style={{
                fontSize:   '11px',
                color:      'var(--muted)',
                marginTop:  '4px',
                lineHeight: 1.3,
              }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Plant Parent (gamification) ─────────────────────────────────────── */}
      <div style={section}>
        <h2 style={sectionTitle}>{t('profile.plantParent')}</h2>

        {/* Level + XP card */}
        <div style={{ ...card, padding: '20px', marginBottom: '12px' }}>
          <div style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            marginBottom:   '16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
              {/* Level medallion */}
              <div style={{
                width:          '56px',
                height:         '56px',
                borderRadius:   '50%',
                background:     'var(--green-light)',
                border:         '2px solid var(--green)',
                display:        'flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                flexShrink:     0,
                lineHeight:     1,
              }}>
                <span style={{ fontSize: '20px' }}>🌿</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--green-dark)', marginTop: '2px' }}>
                  Lv {level.level}
                </span>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontFamily:   'var(--font-display)',
                  fontWeight:   500,
                  fontSize:     '19px',
                  color:        'var(--text)',
                  overflow:     'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace:   'nowrap',
                }}>
                  {t(`level.${Math.min(level.level, 8)}`)}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                  {t('profile.xpEarned', { n: level.xp })}
                </div>
              </div>
            </div>

            {/* Streak chip */}
            <div style={{
              display:      'inline-flex',
              alignItems:   'center',
              gap:          '5px',
              background:   streak > 0 ? '#FEF3C7' : 'var(--green-light)',
              color:        streak > 0 ? '#92400E' : 'var(--muted)',
              fontSize:     '13px',
              fontWeight:   600,
              padding:      '6px 12px',
              borderRadius: '99px',
              flexShrink:   0,
            }}>
              <span style={{ fontSize: '15px' }}>{streak > 0 ? '🔥' : '🌱'}</span>
              {t('profile.streak', { n: streak })}
            </div>
          </div>

          {/* XP progress bar */}
          <div style={{
            height:       '8px',
            borderRadius: '99px',
            background:   'var(--border)',
            overflow:     'hidden',
          }}>
            <div style={{
              height:       '100%',
              width:        `${Math.round(level.progress * 100)}%`,
              background:   'var(--green)',
              borderRadius: '99px',
              transition:   'width 0.4s ease',
            }} />
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '6px' }}>
            {t('profile.xpToLevel', { a: level.xpInLevel, b: level.xpForNext, lvl: level.level + 1 })}
          </div>
        </div>

        {/* Badges grid */}
        <div style={{ ...card, padding: '18px 16px' }}>
          <div style={{
            fontSize:      '12px',
            fontWeight:    500,
            color:         'var(--muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom:  '14px',
          }}>
            🏅 {t('profile.badges', { earned: earnedBadges, total: badges.length })}
          </div>
          <div style={{
            display:             'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap:                 '14px 8px',
          }}>
            {badges.map(b => (
              <div key={b.id} style={{ textAlign: 'center', opacity: b.earned ? 1 : 0.4 }}>
                <div style={{
                  fontSize:     '26px',
                  lineHeight:   1,
                  marginBottom: '6px',
                  filter:       b.earned ? 'none' : 'grayscale(1)',
                }}>
                  {b.icon}
                </div>
                <div style={{
                  fontSize:   '10px',
                  fontWeight: b.earned ? 600 : 400,
                  color:      b.earned ? 'var(--text)' : 'var(--muted)',
                  lineHeight: 1.25,
                }}>
                  {t(`badge.${b.id}`)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── My Plants ──────────────────────────────────────────────────────── */}
      <div style={{ paddingBottom: '28px' }}>
        <h2 style={{ ...sectionTitle, padding: '0 20px 14px', margin: 0 }}>{t('profile.myPlants')}</h2>

        {plants.length === 0 ? (
          <div style={{
            margin:    '0 20px',
            padding:   '18px',
            ...card,
            textAlign: 'center',
            color:     'var(--muted)',
            fontSize:  '14px',
          }}>
            {t('profile.noPlantsYet')}
          </div>
        ) : (
          <div style={{
            display:                  'flex',
            gap:                      '10px',
            overflowX:                'auto',
            paddingLeft:              '20px',
            paddingRight:             '20px',
            paddingBottom:            '4px',
            WebkitOverflowScrolling:  'touch',
            scrollbarWidth:           'none',
            msOverflowStyle:          'none',
          }}>
            {plants.map(plant => (
              <button
                key={plant.id}
                onClick={() => navigate(`/care-tips/${plant.id}`)}
                style={{
                  display:       'inline-flex',
                  alignItems:    'center',
                  gap:           '6px',
                  padding:       '10px 16px',
                  background:    '#fff',
                  border:        '1px solid var(--border)',
                  borderRadius:  '99px',
                  fontSize:      '14px',
                  fontFamily:    'var(--font-body)',
                  color:         'var(--text)',
                  cursor:        'pointer',
                  whiteSpace:    'nowrap',
                  flexShrink:    0,
                  fontWeight:    500,
                }}
              >
                <span style={{ fontSize: '16px' }}>{plant.emoji || '🌿'}</span>
                {plant.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Zone Info ──────────────────────────────────────────────────────── */}
      {zone && (
        <div style={section}>
          <h2 style={sectionTitle}>{t('profile.climateZone')}</h2>
          <div style={card}>

            {/* Zone header */}
            <div style={{
              background: 'var(--green)',
              padding:    '20px',
            }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize:   '22px',
                color:      '#fff',
                marginBottom: '4px',
              }}>
                {user.zone} — {zone.name}
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
                {t('profile.peakTempLine', { temp: zone.peakTemp })}
              </div>
            </div>

            {/* Zone details */}
            <div style={{ padding: '18px 20px' }}>

              {/* Description */}
              <p style={{
                fontSize:    '14px',
                color:       'var(--muted)',
                margin:      '0 0 18px',
                lineHeight:  1.6,
              }}>
                {zone.description}
              </p>

              {/* Grid of attributes */}
              <div style={{
                display:             'grid',
                gridTemplateColumns: '1fr 1fr',
                gap:                 '12px',
                marginBottom:        '18px',
              }}>
                {[
                  { label: t('profile.zoneWatering'), value: zone.watering  },
                  { label: t('profile.zoneHumidity'), value: zone.humidity   },
                  { label: t('profile.zoneMonsoon'),  value: zone.monsoon    },
                  { label: t('profile.zonePeakHeat'), value: `${zone.peakTemp}°C` },
                ].map(({ label, value }) => (
                  <div key={label} style={{
                    background:   'var(--green-light)',
                    borderRadius: '10px',
                    padding:      '12px',
                  }}>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '4px' }}>
                      {label}
                    </div>
                    <div style={{
                      fontSize:    '13px',
                      fontWeight:  500,
                      color:       'var(--green-dark)',
                      lineHeight:  1.4,
                      textTransform: 'capitalize',
                    }}>
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Best plants */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{
                  fontSize:     '12px',
                  fontWeight:   500,
                  color:        'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '8px',
                }}>
                  {t('profile.bestPlants')}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {zone.bestPlants.map(p => (
                    <span key={p} style={{
                      background:   'var(--green-light)',
                      color:        'var(--green-dark)',
                      fontSize:     '12px',
                      fontWeight:   500,
                      padding:      '4px 10px',
                      borderRadius: '99px',
                    }}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* Avoid */}
              <div>
                <div style={{
                  fontSize:      '12px',
                  fontWeight:    500,
                  color:         'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom:  '8px',
                }}>
                  {t('profile.plantsToAvoid')}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {zone.avoid.map(p => (
                    <span key={p} style={{
                      background:   '#FEF3C7',
                      color:        '#92400E',
                      fontSize:     '12px',
                      fontWeight:   500,
                      padding:      '4px 10px',
                      borderRadius: '99px',
                    }}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ── App Info ───────────────────────────────────────────────────────── */}
      <div style={section}>
        <h2 style={sectionTitle}>{t('profile.about')}</h2>
        <div style={{ ...card, padding: '20px' }}>
          <div style={{
            display:       'flex',
            alignItems:    'center',
            gap:           '12px',
            paddingBottom: '16px',
            borderBottom:  '1px solid var(--border)',
            marginBottom:  '16px',
          }}>
            <span style={{ fontSize: '32px' }}>🌿</span>
            <div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize:   '17px',
                color:      'var(--text)',
              }}>
                PlantSaathi v1.0
              </div>
              <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '2px' }}>
                {t('profile.madeWith')}
              </div>
            </div>
          </div>
          <a
            href="https://plantshub.in/?utm_source=plantsaathi&utm_medium=app&utm_campaign=profile"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'space-between',
              textDecoration: 'none',
              color:          'var(--text)',
            }}
          >
            <div>
              <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '2px' }}>
                {t('profile.dataFrom')}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                plantshub.in
              </div>
            </div>
            <span style={{ color: 'var(--muted)', fontSize: '16px' }}>↗</span>
          </a>
          <div style={{ display: 'flex', gap: '16px', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border)', fontSize: '12.5px' }}>
            <button
              onClick={() => navigate('/privacy')}
              style={{ background: 'none', border: 'none', padding: 0, color: '#0F6E56', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
            >
              Privacy Policy
            </button>
            <button
              onClick={() => navigate('/delete-account')}
              style={{ background: 'none', border: 'none', padding: 0, color: '#B91C1C', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
            >
              Delete Account &amp; Data
            </button>
          </div>
        </div>
      </div>

      {/* ── BottomNav ──────────────────────────────────────────────────────── */}
      <BottomNav />

      {calendarOpen && (
        <CareCalendar
          plants={plants}
          onClose={() => setCalendarOpen(false)}
        />
      )}

      {/* ── Update Location sheet ───────────────────────────────────────────
          z-index 9999/10000 sits above BottomNav (z-index 202) so the
          sheet's Cancel button isn't hidden behind the tab bar.
          maxWidth + centered transform matches the mobile column the
          rest of the app uses (BottomNav, AddLocationSheet) so it
          doesn't burst full-width on desktop browsers. */}
      {locationSheetOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setLocationSheetOpen(false)}
            style={{
              position:   'fixed',
              inset:      0,
              background: 'rgba(0,0,0,0.45)',
              zIndex:     9999,
            }}
          />

          {/* Sheet panel */}
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position:      'fixed',
              bottom:        0,
              left:          '50%',
              transform:     'translateX(-50%)',
              width:         '100%',
              maxWidth:      '390px',
              background:    'var(--cream)',
              borderRadius:  '20px 20px 0 0',
              zIndex:        10000,
              paddingBottom: 'max(32px, env(safe-area-inset-bottom))',
              boxShadow:     '0 -8px 32px rgba(0,0,0,0.12)',
            }}
          >
            {/* Drag handle */}
            <div style={{
              width:        '36px',
              height:       '4px',
              borderRadius: '2px',
              background:   'var(--border)',
              margin:       '12px auto 0',
            }} />

            {/* Header */}
            <div style={{ padding: '16px 20px 4px' }}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize:   '20px',
                margin:     '0 0 4px',
                color:      'var(--text)',
              }}>
                {t('profile.sheetTitle')}
              </h2>
              <p style={{
                fontSize: '13px',
                color:    'var(--muted)',
                margin:   0,
                lineHeight: 1.4,
              }}>
                {t('profile.sheetSubtitle')}
              </p>
            </div>

            {/* Actions */}
            <div style={{ padding: '16px 20px 8px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

              {/* GPS path */}
              <button
                onClick={() => {
                  setLocationSheetOpen(false)
                  navigate('/onboarding', { state: { startStep: 2, autoDetect: true } })
                }}
                style={{
                  width:        '100%',
                  padding:      '14px 16px',
                  background:   'var(--green)',
                  color:        '#fff',
                  border:       'none',
                  borderRadius: 'var(--radius)',
                  fontSize:     '15px',
                  fontWeight:   500,
                  fontFamily:   'var(--font-body)',
                  cursor:       'pointer',
                  display:      'flex',
                  alignItems:   'center',
                  gap:          '10px',
                  textAlign:    'left',
                }}
              >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>📍</span>
                <span style={{ flex: 1 }}>
                  <div style={{ fontSize: '15px', fontWeight: 500 }}>{t('profile.useGps')}</div>
                  <div style={{ fontSize: '12px', fontWeight: 400, opacity: 0.85, marginTop: '2px' }}>
                    {t('profile.useGpsSub')}
                  </div>
                </span>
              </button>

              {/* Manual path */}
              <button
                onClick={() => {
                  setLocationSheetOpen(false)
                  navigate('/onboarding', { state: { startStep: 2 } })
                }}
                style={{
                  width:        '100%',
                  padding:      '14px 16px',
                  background:   '#fff',
                  color:        'var(--text)',
                  border:       '1.5px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  fontSize:     '15px',
                  fontWeight:   500,
                  fontFamily:   'var(--font-body)',
                  cursor:       'pointer',
                  display:      'flex',
                  alignItems:   'center',
                  gap:          '10px',
                  textAlign:    'left',
                }}
              >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>✏️</span>
                <span style={{ flex: 1 }}>
                  <div style={{ fontSize: '15px', fontWeight: 500 }}>{t('profile.typeManually')}</div>
                  <div style={{ fontSize: '12px', fontWeight: 400, color: 'var(--muted)', marginTop: '2px' }}>
                    {t('profile.typeManuallySub')}
                  </div>
                </span>
              </button>

              {/* Power-user escape hatch — wipes our saved location
                  state and re-runs GPS. Useful when previous detection
                  saved a wrong place and Nominatim/GPS keep returning
                  the same wrong answer. Subtle styling so it doesn't
                  compete with the two primary actions above. */}
              <button
                onClick={clearCachedAndRetry}
                style={{
                  width:        '100%',
                  padding:      '10px 16px',
                  background:   'transparent',
                  color:        'var(--green)',
                  border:       'none',
                  fontSize:     '13px',
                  fontWeight:   500,
                  fontFamily:   'var(--font-body)',
                  cursor:       'pointer',
                  marginTop:    '8px',
                  textAlign:    'center',
                  lineHeight:   1.4,
                }}
              >
                {t('profile.detectionWrong')}
                <div style={{
                  fontSize:   '11px',
                  fontWeight: 400,
                  color:      'var(--muted)',
                  marginTop:  '3px',
                }}>
                  {t('profile.detectionWrongSub')}
                </div>
              </button>

              {/* Cancel */}
              <button
                onClick={() => setLocationSheetOpen(false)}
                style={{
                  width:        '100%',
                  padding:      '12px 16px',
                  background:   'transparent',
                  color:        'var(--muted)',
                  border:       'none',
                  fontSize:     '14px',
                  fontWeight:   500,
                  fontFamily:   'var(--font-body)',
                  cursor:       'pointer',
                  marginTop:    '4px',
                }}
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </>
      )}

    </div>
  )
}
