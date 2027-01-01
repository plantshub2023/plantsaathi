import { useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, ShieldCheck } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle.js'

const T = { display: 'var(--font-display)', body: 'var(--font-body)' }

function Section({ title, children }) {
  return (
    <section style={{ background: '#fff', border: '1px solid #ecebe4', borderRadius: 16, padding: 18, marginBottom: 12 }}>
      <h2 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 18, margin: '0 0 8px', color: 'var(--text)' }}>
        {title}
      </h2>
      <div style={{ fontSize: 13.5, lineHeight: 1.65, color: '#44443f' }}>
        {children}
      </div>
    </section>
  )
}

export default function Privacy() {
  usePageTitle('Privacy Policy')
  const navigate = useNavigate()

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
          <h1 style={{ fontFamily: T.display, fontWeight: 500, fontSize: 21, margin: 0, color: '#fff', lineHeight: 1.15 }}>
            Privacy Policy
          </h1>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.86)', marginTop: 2 }}>
            PlantSaathi · Effective January 1, 2027
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ background: '#E8F5F0', border: '1px solid #c9e7db', borderRadius: 16, padding: 14, marginBottom: 14, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <ShieldCheck size={20} color="#0F6E56" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: '#0F3D30' }}>
            PlantSaathi respects your privacy. You can use most features locally without creating an account, and you can delete your local or cloud data at any time.
          </p>
        </div>

        <Section title="1. Who We Are">
          <p style={{ margin: 0 }}>
            <strong>PlantSaathi</strong> (accessible at <strong>https://plantsaathi.com</strong> and via the PlantSaathi Android app) is an Indian plant-care assistant operated alongside <strong>PlantsHub</strong> (Siliguri, West Bengal, India). For privacy questions, contact us at{' '}
            <a href="mailto:support@plantsaathi.com" style={{ color: '#0F6E56', fontWeight: 600 }}>support@plantsaathi.com</a>{' '}
            or <a href="mailto:plantshub2023@gmail.com" style={{ color: '#0F6E56', fontWeight: 600 }}>plantshub2023@gmail.com</a>.
          </p>
        </Section>

        <Section title="2. Information We Collect">
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li><strong>Profile &amp; Garden Data:</strong> Your display name, selected Indian city/climate zone, plants you add, care reminders, and wishlist items. By default, this is stored locally on your device.</li>
            <li><strong>Optional Account Data:</strong> If you choose to sign in for cloud sync or community features, we collect your email address and authentication identifier.</li>
            <li><strong>Camera &amp; Plant Photos (On-Demand):</strong> When you use <em>Plant Diagnosis</em>, <em>Plant Identifier</em>, <em>Find Plants</em>, or <em>Light Meter</em>, photos or camera frames are processed solely to provide your requested result. We do not access your camera in the background.</li>
            <li><strong>Approximate Location (Optional):</strong> Only if you tap "Use my location", coordinates are used to assign your Indian climate zone and show local weather. You may type a city manually instead.</li>
            <li><strong>Push Notifications (Optional):</strong> If you opt into watering reminders, we store your browser/device push subscription token to deliver reminders.</li>
            <li><strong>Usage Analytics:</strong> Aggregated, privacy-respecting page and feature analytics (such as Google Analytics 4) to fix bugs and improve plant care accuracy.</li>
          </ul>
        </Section>

        <Section title="3. How We Use Information &amp; Third-Party Services">
          <p style={{ margin: '0 0 8px' }}>We do not sell your personal information. To deliver app features, specific requests are processed by trusted infrastructure providers:</p>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li><strong>AI Plant Care &amp; Vision:</strong> Plant photos and symptom descriptions are sent securely through our server proxy to AI providers (Anthropic Claude / Google Gemini) solely to generate diagnoses, identification, and localized care tips.</li>
            <li><strong>Weather &amp; Geocoding:</strong> City/coordinates may be sent to OpenWeatherMap or OpenStreetMap Nominatim to fetch local weather and zone data.</li>
            <li><strong>Hosting &amp; Sync:</strong> Hostinger and Firebase/cloud storage when you opt into account sync.</li>
            <li><strong>External Store Links:</strong> Clicking product Buy links opens <strong>plantshub.in</strong> in a new tab under PlantsHub&apos;s own privacy and order policies.</li>
          </ul>
        </Section>

        <Section title="4. Data Retention &amp; Deletion">
          <p style={{ margin: '0 0 10px' }}>
            Local garden data stays on your device until you clear it or uninstall the app. If you created a cloud account, we retain your synced data only while your account is active and delete it within <strong>7 days</strong> of a verified deletion request.
          </p>
          <Link
            to="/delete-account"
            style={{ display: 'inline-block', padding: '10px 16px', background: '#1D9E75', color: '#fff', borderRadius: 12, textDecoration: 'none', fontWeight: 600, fontSize: 13 }}
          >
            Manage or Delete My Data →
          </Link>
        </Section>

        <Section title="5. Children's Privacy">
          <p style={{ margin: 0 }}>
            PlantSaathi is intended for general gardening audiences aged 13 and older. We do not knowingly collect personal information from children under 13. If you believe a child has submitted personal data, email us and we will remove it promptly.
          </p>
        </Section>

        <Section title="6. Changes &amp; Contact">
          <p style={{ margin: 0 }}>
            We may update this Privacy Policy as features evolve. Material updates will be reflected by the effective date above. Contact our Privacy &amp; Grievance Desk at{' '}
            <a href="mailto:support@plantsaathi.com" style={{ color: '#0F6E56', fontWeight: 600 }}>support@plantsaathi.com</a>.
          </p>
        </Section>
      </div>
    </div>
  )
}
