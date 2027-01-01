import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useStorage } from '../hooks/useStorage.js'
import { getDueReminders, REMINDER_TYPES } from '../utils/reminders.js'
import { useT } from '../i18n/index.jsx'

// App-wide notification bell. Floats top-right on the main app pages,
// shows a badge with the total number of due care reminders across
// all plants, and opens a bottom sheet listing them with one-tap
// "Done". Pure client-side — reads from localStorage on render/open.
//
// (System push notifications when the app is closed are a separate,
// later piece — they need VAPID keys + a server sender. This is the
// in-app layer.)

const HIDDEN_ROUTES = ['/onboarding', '/login', '/privacy', '/delete-account']

export default function NotificationBell() {
  const { pathname } = useLocation()
  const navigate     = useNavigate()
  const { getPlants, markReminder, hasUser } = useStorage()
  const { t }           = useT()
  const [open, setOpen] = useState(false)
  const [, setTick]     = useState(0)

  if (HIDDEN_ROUTES.some(r => pathname.startsWith(r))) return null
  if (!hasUser()) return null

  const plants = getPlants()
  const due = []
  for (const p of plants) {
    for (const type of getDueReminders(p)) due.push({ plant: p, type })
  }
  const count = due.length

  function handleDone(plantId, type) {
    markReminder(plantId, type)
    setTick(t => t + 1)
  }

  return (
    <>
      {/* Floating bell */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label={count ? t('notif.ariaDue', { n: count }) : t('notif.aria')}
        style={{
          position:       'fixed',
          top:            'max(12px, env(safe-area-inset-top))',
          right:          'max(14px, calc(50% - 195px + 14px))',
          width:          '38px',
          height:         '38px',
          borderRadius:   '50%',
          background:     'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(8px)',
          border:         '1px solid var(--border)',
          boxShadow:      '0 2px 10px rgba(0,0,0,0.08)',
          cursor:         'pointer',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          zIndex:         900,
          color:          count > 0 ? 'var(--green)' : 'var(--muted)',
        }}
      >
        <Bell size={20} strokeWidth={count > 0 ? 2.2 : 1.8} />
        {count > 0 && (
          <span style={{
            position:       'absolute',
            top:            '-2px',
            right:          '-2px',
            minWidth:       '18px',
            height:         '18px',
            padding:        '0 5px',
            borderRadius:   '9px',
            background:     '#EF4444',
            color:          '#fff',
            fontSize:       '11px',
            fontWeight:     700,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            boxSizing:      'border-box',
            fontFamily:     'var(--font-body)',
          }}>
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {/* Sheet */}
      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 9998 }}
          />
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position:      'fixed',
              bottom:        0,
              left:          '50%',
              transform:     'translateX(-50%)',
              width:         '100%',
              maxWidth:      '390px',
              maxHeight:     '75vh',
              overflowY:     'auto',
              background:    'var(--cream)',
              borderRadius:  '20px 20px 0 0',
              zIndex:        9999,
              paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
              boxShadow:     '0 -8px 32px rgba(0,0,0,0.12)',
            }}
          >
            <div style={{ width: '36px', height: '4px', borderRadius: '2px', background: 'var(--border)', margin: '12px auto 0' }} />

            <div style={{ padding: '16px 20px 8px' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '20px', margin: 0, color: 'var(--text)' }}>
                {t('notif.title')}
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '4px 0 0' }}>
                {count === 0 ? t('notif.allCaught') : (count === 1 ? t('notif.tasksDueOne', { n: count }) : t('notif.tasksDueMany', { n: count }))}
              </p>
            </div>

            {count === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 24px 40px' }}>
                <div style={{ fontSize: '40px', marginBottom: '10px' }}>🌿</div>
                <p style={{ fontSize: '14px', color: 'var(--muted)', margin: 0 }}>{t('notif.emptyBody')}</p>
              </div>
            ) : (
              <div style={{ padding: '8px 16px' }}>
                {due.map(({ plant, type }) => {
                  const meta = REMINDER_TYPES[type]
                  return (
                    <div
                      key={`${plant.id}:${type}`}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 14px', background: '#fff', borderRadius: '12px', marginBottom: '8px',
                      }}
                    >
                      <button
                        onClick={() => { setOpen(false); navigate(`/care-tips/${plant.id}`) }}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0, minWidth: 0, flex: 1 }}
                      >
                        <span style={{ fontSize: '20px', lineHeight: 1, flexShrink: 0 }}>{meta.icon}</span>
                        <span style={{ minWidth: 0 }}>
                          <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {plant.name}
                          </span>
                          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{t('notif.due', { type: t(`reminder.${type}`) })}</span>
                        </span>
                      </button>
                      <button
                        onClick={() => handleDone(plant.id, type)}
                        style={{
                          padding: '7px 14px', background: 'var(--green)', color: '#fff', border: 'none',
                          borderRadius: '20px', fontSize: '13px', fontWeight: 500, fontFamily: 'var(--font-body)',
                          cursor: 'pointer', flexShrink: 0, marginLeft: '8px',
                        }}
                      >
                        {t('notif.done')}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}
