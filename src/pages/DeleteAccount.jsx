import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, Trash2, CheckCircle2, Mail } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle.js'

const T = { display: 'var(--font-display)', body: 'var(--font-body)' }

export default function DeleteAccount() {
  usePageTitle('Delete Account & Data')
  const navigate = useNavigate()
  const [cleared, setCleared] = useState(false)
  const [email, setEmail] = useState('')

  function handleClearLocal() {
    if (!window.confirm('Clear all PlantSaathi profile, garden, reminders, and wishlist data stored on this device?')) {
      return
    }
    try {
      localStorage.clear()
    } catch {
      // ignore storage restrictions
    }
    setCleared(true)
  }

  const mailtoHref = `mailto:support@plantsaathi.com,plantshub2023@gmail.com?subject=${encodeURIComponent(
    'PlantSaathi Account & Data Deletion Request'
  )}&body=${encodeURIComponent(
    `Hello PlantSaathi Team,\n\nPlease permanently delete my PlantSaathi account and all associated cloud data.\n\nRegistered Email: ${email || '(enter your email)'}\n\nThank you.`
  )}`

  return (
    <div style={{ minHeight: '100svh', background: '#f0ede6', fontFamily: T.body, color: 'var(--text)', paddingBottom: 48 }}>
      <div style={{ background: '#1D9E75', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          aria-label="Back"
          style={{ width: 36, height: 36, borderRadius: 999, background: 'rgba(255,255,255,0.18)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 20, margin: 0, color: '#fff', lineHeight: 1.15 }}>
            Delete Account &amp; Data
          </h1>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.86)', marginTop: 2 }}>
            PlantSaathi (plantsaathi.com)
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, padding: 18 }}>
          <h2 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 18, margin: '0 0 8px' }}>
            1. Delete Data Stored on This Device (Instant)
          </h2>
          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: '#44443f', margin: '0 0 14px' }}>
            Most PlantSaathi data (your profile name, city/climate zone, saved plants, care reminders, diagnosis history, and wishlist) is stored locally on your device. You can erase it immediately below:
          </p>

          {cleared ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, background: '#E8F5F0', color: '#0F6E56', borderRadius: 12, fontSize: 13.5, fontWeight: 600 }}>
              <CheckCircle2 size={18} />
              All local PlantSaathi data on this device has been cleared.
            </div>
          ) : (
            <button
              onClick={handleClearLocal}
              style={{ width: '100%', padding: '13px 16px', background: '#FEE2E2', color: '#B91C1C', border: '1px solid #FECACA', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: T.body }}
            >
              <Trash2 size={16} />
              Clear Local Device Data Now
            </button>
          )}
        </div>

        <div style={{ background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, padding: 18 }}>
          <h2 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 18, margin: '0 0 8px' }}>
            2. Delete Cloud Account &amp; Synced Data
          </h2>
          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: '#44443f', margin: '0 0 12px' }}>
            If you signed in to PlantSaathi for cloud sync or push reminders, request full permanent deletion of your account, synced garden records, community posts, and notification tokens. Verified requests are completed within <strong>7 days</strong> and no personal data is retained thereafter (except minimal server logs required by law/security, purged within 30 days).
          </p>

          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 6 }}>
            YOUR REGISTERED EMAIL
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12, border: '1px solid #d9d6cc', fontSize: 14, marginBottom: 12, fontFamily: T.body }}
          />

          <a
            href={mailtoHref}
            style={{ width: '100%', boxSizing: 'border-box', padding: '13px 16px', background: '#1D9E75', color: '#fff', borderRadius: 12, fontSize: 14, fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Mail size={16} />
            Email Account Deletion Request
          </a>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '10px 0 0', textAlign: 'center' }}>
            Or email directly: <strong>support@plantsaathi.com</strong>
          </p>
        </div>

        <div style={{ textAlign: 'center', fontSize: 13 }}>
          <Link to="/privacy" style={{ color: '#0F6E56', fontWeight: 600, textDecoration: 'none' }}>
            View Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  )
}
