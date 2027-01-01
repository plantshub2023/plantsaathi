import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { login, register } from '../utils/cloudSync.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'

// Sign in / create account, restyled to the v2 "Claude skin" (Fraunces + DM Sans,
// brand greens). Login stays OPTIONAL — the app works fully as a guest; signing
// in only adds cross-device backup/sync. All auth logic (cloudSync login/register,
// validation, guest escape) is unchanged — only the presentation is new.
export default function Login() {
  const { t } = useT()
  usePageTitle(t('login.pageTitle'))
  const navigate = useNavigate()

  const [mode,     setMode]     = useState('login')   // 'login' | 'register'
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [busy,     setBusy]     = useState(false)
  const [error,    setError]    = useState('')
  const [focused,  setFocused]  = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const mail = email.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) {
      setError(t('login.errorInvalidEmail'))
      return
    }
    if (password.length < 6) {
      setError(t('login.errorPasswordShort'))
      return
    }
    setBusy(true)
    try {
      if (mode === 'register') {
        await register(mail, password)
      } else {
        await login(mail, password)
      }
      navigate('/garden', { replace: true })
    } catch (err) {
      setError(err.message || t('login.errorGeneric'))
    } finally {
      setBusy(false)
    }
  }

  // ── styles ──────────────────────────────────────────────────────
  const page = {
    minHeight:      '100svh',
    background:      'radial-gradient(120% 80% at 50% -10%, #EAF3EC 0%, #F4F7F4 46%, #EFF2EC 100%)',
    fontFamily:     'var(--font-body)',
    color:          'var(--text)',
    display:        'flex',
    flexDirection:  'column',
    justifyContent: 'center',
    padding:        '24px',
    boxSizing:      'border-box',
  }
  const fieldWrap = (name) => ({
    display:      'flex',
    alignItems:   'center',
    gap:          '10px',
    background:   '#fff',
    border:       `1.5px solid ${focused === name ? 'var(--green)' : '#e6e3db'}`,
    borderRadius: '14px',
    padding:      '0 14px',
    marginBottom: '12px',
    transition:   'border-color .15s',
  })
  const inputStyle = {
    flex:       1,
    minWidth:   0,
    padding:    '14px 0',
    fontSize:   '16px',
    fontFamily: 'var(--font-body)',
    color:      'var(--text)',
    background: 'transparent',
    border:     'none',
    outline:    'none',
  }

  return (
    <div style={page}>
      <div style={{ maxWidth: '400px', width: '100%', margin: '0 auto' }}>

        {/* Brand */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '22px' }}>
          <span style={{ width: '54px', height: '54px', borderRadius: '17px', background: '#fff', border: '1px solid #ececec', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px -10px rgba(20,40,30,.4)' }}>
            <svg width="30" height="30" viewBox="0 0 256 256"><path d="M128 176 C 84 176, 56 148, 56 102 C 56 90, 60 78, 66 70 C 108 78, 128 118, 128 176 Z" fill="#1D9E75" /><path d="M128 176 C 172 176, 200 148, 200 102 C 200 90, 196 78, 190 70 C 148 78, 128 118, 128 176 Z" fill="#1D9E75" /><rect x="122" y="150" width="12" height="42" rx="6" fill="#1D9E75" /><circle cx="128" cy="196" r="12" fill="#1D9E75" /></svg>
          </span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '17px', color: 'var(--green-dark)', marginTop: '10px' }}>
            PlantSaathi
          </span>
        </div>

        {/* Heading */}
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '28px', textAlign: 'center', margin: '0 0 6px', color: 'var(--text)', letterSpacing: '-.01em' }}>
          {mode === 'login' ? t('login.heading') : t('login.headingRegister')}
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--muted)', textAlign: 'center', margin: '0 0 24px', lineHeight: 1.5 }}>
          {mode === 'login' ? t('login.subtitle') : t('login.subtitleRegister')}
        </p>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: '#EDEBE3', padding: '4px', borderRadius: '14px' }}>
          {['login', 'register'].map(m => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError('') }}
              style={{
                flex: 1, padding: '11px', fontSize: '14px', fontWeight: 700,
                fontFamily: 'var(--font-body)', borderRadius: '11px', cursor: 'pointer',
                border: 'none', transition: 'all .18s',
                background: mode === m ? '#fff' : 'transparent',
                color:      mode === m ? 'var(--green-dark)' : 'var(--muted)',
                boxShadow:  mode === m ? '0 2px 6px -2px rgba(20,40,30,.2)' : 'none',
              }}
            >
              {m === 'login' ? t('login.tabSignIn') : t('login.tabCreateAccount')}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={fieldWrap('email')}>
            <Mail size={18} color={focused === 'email' ? 'var(--green)' : '#9a9a92'} strokeWidth={1.9} />
            <input
              type="email"
              placeholder={t('login.emailPlaceholder')}
              value={email}
              onChange={e => setEmail(e.target.value)}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused('')}
              autoComplete="email"
              style={inputStyle}
            />
          </div>

          {/* Password */}
          <div style={fieldWrap('password')}>
            <Lock size={18} color={focused === 'password' ? 'var(--green)' : '#9a9a92'} strokeWidth={1.9} />
            <input
              type={showPw ? 'text' : 'password'}
              placeholder={t('login.passwordPlaceholder')}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused('')}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              style={inputStyle}
            />
            <button
              type="button"
              onClick={() => setShowPw(v => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer', display: 'flex', color: '#9a9a92' }}
            >
              {showPw ? <EyeOff size={18} strokeWidth={1.9} /> : <Eye size={18} strokeWidth={1.9} />}
            </button>
          </div>

          {error && (
            <div style={{ padding: '11px 13px', background: '#FCEBEB', borderRadius: '11px', fontSize: '13px', color: '#C0392B', marginBottom: '12px', lineHeight: 1.4 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            style={{
              width: '100%', padding: '15px', fontSize: '15.5px', fontWeight: 700,
              fontFamily: 'var(--font-body)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: busy ? '#a9c9bd' : 'var(--green)',
              border: 'none', borderRadius: '15px',
              cursor: busy ? 'not-allowed' : 'pointer',
              boxShadow: busy ? 'none' : '0 12px 26px -12px rgba(29,158,117,.7)',
              transition: 'background .15s',
            }}
          >
            {busy ? t('login.busy') : (mode === 'login' ? t('login.signIn') : t('login.createAccount'))}
            {!busy && <ArrowRight size={17} strokeWidth={2.4} />}
          </button>
        </form>

        {/* Guest escape */}
        <button
          type="button"
          onClick={() => navigate('/garden')}
          style={{ width: '100%', padding: '13px', marginTop: '16px', background: 'transparent', border: 'none', color: 'var(--green-dark)', fontSize: '14px', fontWeight: 700, fontFamily: 'var(--font-body)', cursor: 'pointer' }}
        >
          {t('login.continueAsGuest')}
        </button>
        <p style={{ fontSize: '11.5px', color: 'var(--muted)', textAlign: 'center', marginTop: '8px', lineHeight: 1.5, opacity: 0.85 }}>
          {t('login.guestNote')}
        </p>
      </div>
    </div>
  )
}
