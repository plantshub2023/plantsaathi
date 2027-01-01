import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react'
import { login, register, loginWithGoogle } from '../utils/cloudSync.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  )
}

export default function Login() {
  const { t } = useT()
  usePageTitle(t('login.pageTitle'))
  const navigate = useNavigate()

  const [mode,       setMode]       = useState('login')   // 'login' | 'register'
  const [email,      setEmail]      = useState('')
  const [password,   setPassword]   = useState('')
  const [showPw,     setShowPw]     = useState(false)
  const [busy,       setBusy]       = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)
  const [error,      setError]      = useState('')
  const [notice,     setNotice]     = useState('')
  const [focused,    setFocused]    = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setNotice('')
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
        const res = await register(mail, password)
        if (res?.needsEmailConfirm) {
          setNotice(`Verification link sent to ${mail}. Please check your inbox and then sign in.`)
          setMode('login')
          return
        }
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

  async function handleGoogle() {
    setError('')
    setNotice('')
    setGoogleBusy(true)
    try {
      await loginWithGoogle()
    } catch (err) {
      setError(err.message || 'Google sign-in is not configured yet. Use email below.')
      setGoogleBusy(false)
    }
  }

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
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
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
        <p style={{ fontSize: '14px', color: 'var(--muted)', textAlign: 'center', margin: '0 0 20px', lineHeight: 1.5 }}>
          {mode === 'login' ? t('login.subtitle') : t('login.subtitleRegister')}
        </p>

        {/* Continue with Google */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleBusy || busy}
          style={{
            width:          '100%',
            padding:        '14px 16px',
            background:     '#fff',
            border:         '1.5px solid #dfdCD3',
            borderRadius:   '15px',
            fontSize:       '15px',
            fontWeight:     700,
            fontFamily:     'var(--font-body)',
            color:          'var(--text)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            '10px',
            cursor:         googleBusy ? 'not-allowed' : 'pointer',
            boxShadow:      '0 2px 8px -4px rgba(20,40,30,.12)',
          }}
        >
          <GoogleIcon />
          {googleBusy ? 'Connecting to Google…' : 'Continue with Google'}
        </button>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '18px 0' }}>
          <div style={{ flex: 1, height: '1px', background: '#e2dfd7' }} />
          <span style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600 }}>or with email</span>
          <div style={{ flex: 1, height: '1px', background: '#e2dfd7' }} />
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: '#EDEBE3', padding: '4px', borderRadius: '14px' }}>
          {['login', 'register'].map(m => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError(''); setNotice('') }}
              style={{
                flex: 1, padding: '10px', fontSize: '14px', fontWeight: 700,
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

          {notice && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '11px 13px', background: '#E8F5F0', borderRadius: '11px', fontSize: '13px', color: '#0F6E56', marginBottom: '12px', lineHeight: 1.45 }}>
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div style={{ padding: '11px 13px', background: '#FCEBEB', borderRadius: '11px', fontSize: '13px', color: '#C0392B', marginBottom: '12px', lineHeight: 1.4 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy || googleBusy}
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
          style={{ width: '100%', padding: '13px', marginTop: '14px', background: 'transparent', border: 'none', color: 'var(--green-dark)', fontSize: '14px', fontWeight: 700, fontFamily: 'var(--font-body)', cursor: 'pointer' }}
        >
          {t('login.continueAsGuest')}
        </button>
        <p style={{ fontSize: '11.5px', color: 'var(--muted)', textAlign: 'center', marginTop: '6px', lineHeight: 1.5, opacity: 0.85 }}>
          {t('login.guestNote')}
        </p>
      </div>
    </div>
  )
}
