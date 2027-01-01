import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStorage } from '../hooks/useStorage.js'
import { PLANTS } from '../data/plants.js'
import { matchTreatments } from '../data/treatments.js'
import { trackDiagnosisRun } from '../utils/analytics.js'
import { CLAUDE_MODEL, CLAUDE_PROXY_URL, extractClaudeText } from '../utils/aiConfig.js'
import { withPlantshubUtm } from '../utils/plantshubLinks.js'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'

// ─── Constants ────────────────────────────────────────────────────────────────

const SYMPTOMS = [
  'Yellow leaves', 'Brown spots', 'Wilting', 'Dropping leaves',
  'White powder', 'Sticky residue', 'Root rot', 'Leggy growth',
  'Pest damage', 'No growth',
]

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]

const SEVERITY_STYLE = {
  high:   { background: '#FEE2E2', color: '#DC2626' },
  medium: { background: '#FEF3C7', color: '#D97706' },
  low:    { background: '#DCFCE7', color: '#16A34A' },
}

// ─── FileReader helper ────────────────────────────────────────────────────────

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = e => resolve(e.target.result)
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Diagnosis() {
  const { t } = useT()
  usePageTitle(t('diagnosis.pageTitle'))
  const navigate = useNavigate()
  const { getPlants, getUser, saveDiagnosis } = useStorage()

  const plants = getPlants()
  const user   = getUser()

  const [selectedPlantId, setSelectedPlantId] = useState(null)
  const [photo,           setPhoto]           = useState(null)   // data URL
  const [symptoms,        setSymptoms]        = useState([])
  const [loading,         setLoading]         = useState(false)
  const [result,          setResult]          = useState(null)
  const [error,           setError]           = useState(null)

  const cameraRef      = useRef(null)
  const galleryRef     = useRef(null)
  const resultRef      = useRef(null)
  const selectedPlant  = plants.find(p => p.id === selectedPlantId)
  const canDiagnose    = !loading && (!!photo || symptoms.length > 0)
  const currentMonth   = MONTHS[new Date().getMonth()]

  // ─── Handlers ──────────────────────────────────────────────────────────────

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setResult(null)
    setError(null)
    const dataURL = await readAsDataURL(file)
    setPhoto(dataURL)
  }

  function toggleSymptom(s) {
    setSymptoms(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    )
  }

  async function diagnoseWithAI() {
    setLoading(true)
    setResult(null)
    setError(null)

    try {
      // Build vision content — image first (if present), then text prompt
      const content = []

      if (photo) {
        const [meta, rawData] = photo.split(',')
        const mediaType = meta.match(/:(.*?);/)?.[1] ?? 'image/jpeg'
        content.push({
          type: 'image',
          source: { type: 'base64', media_type: mediaType, data: rawData },
        })
      }

      const plantName    = selectedPlant?.name ?? 'Unknown plant'
      const symptomsText = symptoms.length > 0 ? symptoms.join(', ') : 'None specified'

      content.push({
        type: 'text',
        text: `You are an expert Indian horticulturist.
Plant: ${plantName}${selectedPlant?.category ? `\nCategory: ${selectedPlant.category}` : ''}
City: ${user?.city ?? 'India'}
Zone: ${user?.zone ?? 'Z16'} - ${user?.zoneName ?? 'Subtropical'}
Month: ${currentMonth}
Symptoms reported: ${symptomsText}

Diagnose this plant problem for Indian conditions.
Respond in this exact JSON format only, no other text:
{
  "problem": "problem name",
  "severity": "high/medium/low",
  "cause": "2-3 sentences explaining cause",
  "fixes": ["fix 1", "fix 2", "fix 3"],
  "zone_note": "specific tip for this zone and season",
  "product": "one product available in India"
}`,
      })

      const res = await fetch(CLAUDE_PROXY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model:      CLAUDE_MODEL,
          max_tokens: 2048,
          messages:   [{ role: 'user', content }],
        }),
      })

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}))
        throw new Error(errBody.error?.message ?? `API error ${res.status}`)
      }

      const apiData   = await res.json()
      const rawText   = extractClaudeText(apiData)
      const jsonMatch = rawText.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error(t('diagnosis.errParse'))

      const diagnosis = JSON.parse(jsonMatch[0])
      setResult(diagnosis)

      // Analytics: only send name if it matches the public PLANTS catalog —
      // user-edited names may contain PII.
      const isCatalogName = !!selectedPlant?.name &&
        PLANTS.some(p => p.name === selectedPlant.name)
      trackDiagnosisRun(isCatalogName ? selectedPlant.name : 'unknown')

      // Persist to plant history
      if (selectedPlantId) {
        saveDiagnosis(selectedPlantId, { ...diagnosis, photo, symptoms })
      }

      // Scroll result into view
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)

    } catch (err) {
      setError(err.message ?? t('diagnosis.errGeneric'))
    } finally {
      setLoading(false)
    }
  }

  // ─── Shared style tokens ────────────────────────────────────────────────────

  const page = {
    minHeight:     '100svh',
    background:    '#f0ede6',
    fontFamily:    'var(--font-body)',
    color:         'var(--text)',
    paddingBottom: '124px',
  }

  const card = (extra = {}) => ({
    background:   'var(--cream)',
    borderRadius: 'var(--radius)',
    margin:       '0 16px 12px',
    padding:      '20px',
    ...extra,
  })

  const labelStyle = {
    display:       'block',
    fontSize:      '12px',
    fontWeight:    500,
    color:         'var(--muted)',
    marginBottom:  '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
  }

  const btnPrimary = {
    width:        '100%',
    padding:      '16px',
    fontSize:     '16px',
    fontWeight:   500,
    fontFamily:   'var(--font-body)',
    color:        '#fff',
    background:   'var(--green)',
    border:       'none',
    borderRadius: 'var(--radius)',
    cursor:       'pointer',
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div style={page}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={card({ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 20px' })}>
        <button
          onClick={() => navigate('/garden')}
          style={{
            background: 'none', border: 'none', fontSize: '22px',
            cursor: 'pointer', color: 'var(--text)', padding: '4px', lineHeight: 1, flexShrink: 0,
          }}
        >
          ←
        </button>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 500,
          fontSize:   '22px',
          margin:     0,
          color:      'var(--text)',
        }}>
          {t('diagnosis.heading')}
        </h1>
      </div>

      {/* ── Plant selector (only when plants exist) ────────────────────────── */}
      {plants.length > 0 && (
        <div style={card({ padding: '16px 20px' })}>
          <p style={{
            fontSize:      '11px',
            color:         '#aaa',
            letterSpacing: '1px',
            marginBottom:  '10px',
            margin:        '0 0 10px',
            textTransform: 'uppercase',
          }}>
            {t('diagnosis.selectPlant')}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {plants.map(p => {
              const active = p.id === selectedPlantId
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPlantId(active ? null : p.id)
                    setResult(null)
                    setError(null)
                  }}
                  style={{
                    background:   active ? '#E8F5F0' : '#fff',
                    border:       `1.5px solid ${active ? '#1D9E75' : '#E0E0E0'}`,
                    borderRadius: '20px',
                    padding:      '8px 14px',
                    display:      'inline-flex',
                    alignItems:   'center',
                    gap:          '6px',
                    fontSize:     '14px',
                    color:        active ? '#1D9E75' : '#333',
                    fontWeight:   active ? 500 : 400,
                    fontFamily:   'var(--font-body)',
                    cursor:       'pointer',
                  }}
                >
                  {p.emoji} {p.name}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Upload zone ────────────────────────────────────────────────────── */}
      <div style={card({ padding: '16px 20px' })}>
        <span style={labelStyle}>{t('diagnosis.plantPhoto')}</span>

        <div
          style={{
            border:         photo ? 'none' : '2px dashed var(--border)',
            borderRadius:   'var(--radius)',
            height:         '200px',
            background:     photo ? '#111' : 'var(--green-light)',
            display:        'flex',
            flexDirection:  'column',
            alignItems:     'center',
            justifyContent: 'center',
            cursor:         'default',
            overflow:       'hidden',
            transition:     'background 0.2s',
          }}
        >
          {photo ? (
            <img
              src={photo}
              alt="Sick plant"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <>
              <span style={{ fontSize: '40px', marginBottom: '10px' }}>🔬</span>
              <p style={{ margin: '0 0 4px', fontWeight: 500, fontSize: '15px', color: 'var(--green-dark)' }}>
                {t('diagnosis.uploadPrompt')}
              </p>
              <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--muted)' }}>
                {t('diagnosis.uploadHint')}
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => cameraRef.current?.click()}
                  style={{
                    background: 'var(--green)', color: '#fff', border: 'none',
                    borderRadius: '99px', padding: '9px 16px', fontSize: '13px',
                    fontFamily: 'var(--font-body)', fontWeight: 500, cursor: 'pointer',
                  }}
                >
                  📷 {t('diagnosis.takePhoto')}
                </button>
                <button
                  onClick={() => galleryRef.current?.click()}
                  style={{
                    background: '#fff', color: 'var(--green-dark)',
                    border: '1.5px solid var(--green)', borderRadius: '99px',
                    padding: '9px 16px', fontSize: '13px',
                    fontFamily: 'var(--font-body)', fontWeight: 500, cursor: 'pointer',
                  }}
                >
                  🖼️ {t('diagnosis.gallery')}
                </button>
              </div>
            </>
          )}
        </div>

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handleFile}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFile}
        />

        {photo && (
          <button
            onClick={() => { setPhoto(null); setResult(null); setError(null) }}
            style={{
              display:        'block',
              margin:         '10px auto 0',
              background:     'none',
              border:         'none',
              color:          'var(--muted)',
              fontSize:       '13px',
              cursor:         'pointer',
              textDecoration: 'underline',
              fontFamily:     'var(--font-body)',
            }}
          >
            {t('diagnosis.retake')}
          </button>
        )}
      </div>

      {/* ── Symptom chips (show after photo or always) ──────────────────────── */}
      <div style={card({ padding: '16px 20px' })}>
        <span style={labelStyle}>{t('diagnosis.symptomsLabel')}</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {SYMPTOMS.map(s => {
            const sel = symptoms.includes(s)
            return (
              <button
                key={s}
                onClick={() => toggleSymptom(s)}
                style={{
                  padding:      '8px 14px',
                  borderRadius: '100px',
                  border:       `1.5px solid ${sel ? '#DC2626' : 'var(--border)'}`,
                  background:   sel ? '#FEE2E2' : '#fff',
                  color:        sel ? '#DC2626' : 'var(--text)',
                  fontFamily:   'var(--font-body)',
                  fontSize:     '13px',
                  fontWeight:   sel ? 600 : 400,
                  cursor:       'pointer',
                  transition:   'all 0.15s',
                }}
              >
                {s}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Diagnose button ─────────────────────────────────────────────────── */}
      <div style={{ margin: '0 16px 12px' }}>
        <button
          style={{
            ...btnPrimary,
            opacity: canDiagnose ? 1 : 0.35,
            cursor:  canDiagnose ? 'pointer' : 'not-allowed',
          }}
          disabled={!canDiagnose}
          onClick={diagnoseWithAI}
        >
          {loading ? `🔄  ${t('diagnosis.analysing')}` : `🔬  ${t('diagnosis.diagnoseBtn')}`}
        </button>
      </div>

      {/* ── Error state ─────────────────────────────────────────────────────── */}
      {error && (
        <div style={{
          margin:       '0 16px 12px',
          padding:      '14px 18px',
          background:   '#FEE2E2',
          borderRadius: 'var(--radius)',
          color:        '#DC2626',
          fontSize:     '14px',
          lineHeight:   1.5,
        }}>
          ⚠️  {error}
        </div>
      )}

      {/* ── Result display ──────────────────────────────────────────────────── */}
      {result && (
        <div ref={resultRef} style={{ margin: '0 16px 12px', scrollMarginTop: '68px' }}>

          {/* Problem + severity */}
          <div style={{
            background:   'var(--cream)',
            borderRadius: 'var(--radius)',
            padding:      '20px',
            marginBottom: '10px',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '10px', paddingRight: '44px' }}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize:   '22px',
                margin:     0,
                color:      'var(--text)',
                lineHeight: 1.2,
              }}>
                {result.problem}
              </h2>
              {result.severity && (
                <span style={{
                  flexShrink:   0,
                  padding:      '4px 12px',
                  borderRadius: '100px',
                  fontSize:     '12px',
                  fontWeight:   700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  ...(SEVERITY_STYLE[result.severity] ?? SEVERITY_STYLE.medium),
                }}>
                  {result.severity}
                </span>
              )}
            </div>
          </div>

          {/* What is happening */}
          <div style={{
            background:   'var(--cream)',
            borderRadius: 'var(--radius)',
            padding:      '18px 20px',
            marginBottom: '10px',
          }}>
            <p style={{ ...labelStyle, marginBottom: '8px' }}>{t('diagnosis.whatHappening')}</p>
            <p style={{ fontSize: '14px', lineHeight: 1.65, margin: 0, color: 'var(--text)' }}>
              {result.cause}
            </p>
          </div>

          {/* How to fix */}
          <div style={{
            background:   'var(--cream)',
            borderRadius: 'var(--radius)',
            padding:      '18px 20px',
            marginBottom: '10px',
          }}>
            <p style={{ ...labelStyle, marginBottom: '12px' }}>{t('diagnosis.howToFix')}</p>
            <ol style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {result.fixes?.map((fix, i) => (
                <li key={i} style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text)' }}>
                  {fix}
                </li>
              ))}
            </ol>
          </div>

          {/* Zone note */}
          {result.zone_note && (
            <div style={{
              background:   '#FEF3C7',
              borderRadius: 'var(--radius)',
              padding:      '16px 18px',
              marginBottom: '10px',
              display:      'flex',
              gap:          '10px',
            }}>
              <span style={{ fontSize: '18px', flexShrink: 0 }}>📍</span>
              <div>
                <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 600, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {t('diagnosis.zoneTip', { zone: user?.zone })}
                </p>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: '#78350F' }}>
                  {result.zone_note}
                </p>
              </div>
            </div>
          )}

          {/* Treatment funnel — curated PlantsHub care products matched to
              the diagnosis text (problem + cause + fixes + symptoms). */}
          {(() => {
            const treatments = matchTreatments({ ...result, symptoms })
            if (treatments.length === 0) return null
            return (
              <div style={{
                background:   'var(--green-light)',
                borderRadius: 'var(--radius)',
                padding:      '18px 20px',
              }}>
                <p style={{ margin: '0 0 2px', fontSize: '13px', fontWeight: 700, color: 'var(--green-dark)' }}>
                  🛒 {t('funnel.title')}
                </p>
                <p style={{ margin: '0 0 14px', fontSize: '12px', color: 'var(--green-dark)', opacity: 0.85 }}>
                  {t('funnel.subtitle')}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {treatments.map(p => (
                    <a
                      key={p.id}
                      href={withPlantshubUtm(p.url, 'diagnosis_treatment', p.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display:        'flex',
                        alignItems:     'center',
                        gap:            '12px',
                        padding:        '12px 14px',
                        background:     '#fff',
                        border:         '1px solid var(--border)',
                        borderRadius:   '12px',
                        textDecoration: 'none',
                      }}
                    >
                      <span style={{ fontSize: '24px', lineHeight: 1, flexShrink: 0 }}>{p.emoji}</span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>
                          {t(`treatment.${p.id}.name`)}
                        </span>
                        <span style={{ display: 'block', fontSize: '12px', color: 'var(--muted)', marginTop: '1px' }}>
                          {t(`treatment.${p.id}.blurb`)}
                        </span>
                      </span>
                      <span style={{
                        flexShrink:   0,
                        padding:      '7px 14px',
                        background:   'var(--green)',
                        color:        '#fff',
                        borderRadius: '99px',
                        fontSize:     '12px',
                        fontWeight:   600,
                        whiteSpace:   'nowrap',
                      }}>
                        {t('funnel.buy')} →
                      </span>
                    </a>
                  ))}
                </div>

                <p style={{ margin: '10px 0 0', fontSize: '11px', color: 'var(--green-dark)', opacity: 0.7, textAlign: 'center' }}>
                  {t('funnel.note')}
                </p>
              </div>
            )
          })()}

          {/* Add to garden — only when no plant was selected */}
          {!selectedPlantId && (
            <div style={{
              background:   'var(--cream)',
              borderRadius: 'var(--radius)',
              padding:      '18px 20px',
              marginTop:    '10px',
              textAlign:    'center',
            }}>
              <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--muted)' }}>
                {t('diagnosis.addToGarden')}
              </p>
              <button
                onClick={() => navigate('/add-plant')}
                style={{
                  padding:      '12px 24px',
                  fontSize:     '14px',
                  fontWeight:   500,
                  fontFamily:   'var(--font-body)',
                  color:        '#fff',
                  background:   '#1D9E75',
                  border:       'none',
                  borderRadius: '20px',
                  cursor:       'pointer',
                }}
              >
                🌱 {t('diagnosis.addThisPlant')}
              </button>
            </div>
          )}

        </div>
      )}

      <BottomNav />
    </div>
  )
}
