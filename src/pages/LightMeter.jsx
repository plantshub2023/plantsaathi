import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'

// ─── Light-level buckets ────────────────────────────────────────────────────────
//
// Average perceived luminance from the camera frame runs 0–255. Phone cameras
// auto-expose, so these thresholds are deliberately rough — they exist to sort a
// spot into one of four buckets, not to report a true lux value. The `lux`
// numbers are coarse representative estimates only (shown with a ≈).
//
// `min` is the inclusive lower luminance bound for the bucket.

const BUCKETS = [
  {
    id:       'low',
    min:      0,
    lux:      120,
    color:    '#6B7280',   // slate — dim
    nameKey:  'lightmeter.lowName',
    luxKey:   'lightmeter.lowLux',
    plantKey: 'lightmeter.lowPlants',
    emoji:    '🌑',
  },
  {
    id:       'medium',
    min:      70,
    lux:      600,
    color:    '#D97706',   // amber — indirect
    nameKey:  'lightmeter.mediumName',
    luxKey:   'lightmeter.mediumLux',
    plantKey: 'lightmeter.mediumPlants',
    emoji:    '⛅',
  },
  {
    id:       'bright',
    min:      130,
    lux:      4000,
    color:    '#1D9E75',   // brand green — the sweet spot for most plants
    nameKey:  'lightmeter.brightName',
    luxKey:   'lightmeter.brightLux',
    plantKey: 'lightmeter.brightPlants',
    emoji:    '🌤️',
  },
  {
    id:       'direct',
    min:      200,
    lux:      20000,
    color:    '#EAB308',   // sun yellow — full sun
    nameKey:  'lightmeter.directName',
    luxKey:   'lightmeter.directLux',
    plantKey: 'lightmeter.directPlants',
    emoji:    '☀️',
  },
]

// Pick the bucket for a given 0–255 luminance (highest min that is <= value).
function bucketFor(luminance) {
  let chosen = BUCKETS[0]
  for (const b of BUCKETS) {
    if (luminance >= b.min) chosen = b
  }
  return chosen
}

// ─── Sampling config ────────────────────────────────────────────────────────────

const SAMPLE_W   = 64
const SAMPLE_H   = 48
const SAMPLE_MS  = 333          // ~3 readings / sec
const EMA_ALPHA  = 0.3          // smoothing so the number doesn't jitter

// ─── Component ──────────────────────────────────────────────────────────────────

export default function LightMeter() {
  const { t } = useT()
  usePageTitle(t('lightmeter.pageTitle'))
  const navigate = useNavigate()

  const [running,    setRunning]    = useState(false)
  const [starting,   setStarting]   = useState(false)
  const [error,      setError]      = useState(null)
  const [luminance,  setLuminance]  = useState(null)   // smoothed 0–255, null until first sample

  const videoRef   = useRef(null)
  const canvasRef  = useRef(null)
  const streamRef  = useRef(null)
  const timerRef   = useRef(null)
  const smoothRef  = useRef(null)    // running EMA value

  // ─── Teardown — stop tracks + clear the sampling loop ────────────────────────

  function stopMeter() {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    smoothRef.current = null
    setRunning(false)
    setStarting(false)
  }

  // Always clean up the camera + timer when the page unmounts.
  useEffect(() => stopMeter, [])

  // ─── One brightness sample ───────────────────────────────────────────────────

  function sampleFrame() {
    const video  = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    if (video.readyState < 2 || !video.videoWidth) return   // not enough data yet

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    ctx.drawImage(video, 0, 0, SAMPLE_W, SAMPLE_H)

    let data
    try {
      data = ctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data
    } catch {
      return   // e.g. tainted canvas — ignore this tick
    }

    // Average perceived luminance over every 2nd pixel (stride 8 bytes = 2 px).
    let sum = 0
    let count = 0
    for (let i = 0; i < data.length; i += 8) {
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
      count++
    }
    if (!count) return
    const avg = sum / count

    // Exponential moving average for a steady on-screen number.
    smoothRef.current = smoothRef.current == null
      ? avg
      : EMA_ALPHA * avg + (1 - EMA_ALPHA) * smoothRef.current

    setLuminance(smoothRef.current)
  }

  // ─── Start the camera + sampling loop ────────────────────────────────────────

  async function startMeter() {
    setError(null)
    setLuminance(null)
    smoothRef.current = null

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(t('lightmeter.errNoCamera'))
      return
    }

    setStarting(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream

      const video = videoRef.current
      if (!video) {
        // Unmounted/aborted while awaiting permission — release immediately.
        stream.getTracks().forEach(track => track.stop())
        streamRef.current = null
        setStarting(false)
        return
      }

      video.srcObject = stream
      video.setAttribute('playsinline', 'true')   // iOS Safari: don't go fullscreen
      await video.play().catch(() => {})

      setRunning(true)
      setStarting(false)
      timerRef.current = setInterval(sampleFrame, SAMPLE_MS)
    } catch (err) {
      // Release anything we partially acquired.
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      setStarting(false)
      const name = err?.name
      if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') {
        setError(t('lightmeter.errDenied'))
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
        setError(t('lightmeter.errNoCamera'))
      } else {
        setError(t('lightmeter.errGeneric'))
      }
    }
  }

  // ─── Derived display values ──────────────────────────────────────────────────

  const lum         = luminance == null ? null : Math.round(luminance)
  const bucket      = lum == null ? null : bucketFor(luminance)
  const barPct      = lum == null ? 0 : Math.max(2, Math.min(100, Math.round((luminance / 255) * 100)))

  // ─── Shared style tokens (mirror Diagnosis.jsx) ──────────────────────────────

  const page = {
    minHeight:     '100svh',
    background:    '#f0ede6',
    fontFamily:    'var(--font-body)',
    color:         'var(--text)',
    paddingBottom: '88px',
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

  // ─── Render ───────────────────────────────────────────────────────────────────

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
          aria-label="Back"
        >
          ←
        </button>
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 500,
            fontSize:   '22px',
            margin:     0,
            color:      'var(--text)',
          }}>
            {t('lightmeter.heading')}
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--muted)' }}>
            {t('lightmeter.subtitle')}
          </p>
        </div>
      </div>

      {/* ── Camera viewport + live reading ─────────────────────────────────── */}
      <div style={card({ padding: '16px 20px' })}>
        <span style={labelStyle}>{t('lightmeter.readingLabel')}</span>

        {/* Live video (or placeholder when idle) */}
        <div style={{
          position:       'relative',
          borderRadius:   'var(--radius)',
          height:         '220px',
          background:     '#111',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          overflow:       'hidden',
        }}>
          <video
            ref={videoRef}
            muted
            playsInline
            style={{
              width:      '100%',
              height:     '100%',
              objectFit:  'cover',
              display:    running ? 'block' : 'none',
            }}
          />
          {!running && (
            <div style={{ textAlign: 'center', padding: '0 24px' }}>
              <span style={{ fontSize: '40px', display: 'block', marginBottom: '8px' }}>💡</span>
              <p style={{ margin: 0, fontSize: '13px', color: '#cfcfcf', lineHeight: 1.5 }}>
                {starting ? t('lightmeter.starting') : t('lightmeter.idleHint')}
              </p>
            </div>
          )}

          {/* Live numeric overlay */}
          {running && lum != null && bucket && (
            <div style={{
              position:     'absolute',
              top:          '10px',
              left:         '10px',
              background:   'rgba(0,0,0,0.55)',
              color:        '#fff',
              borderRadius: '10px',
              padding:      '6px 10px',
              fontSize:     '12px',
              fontWeight:   500,
              lineHeight:   1.4,
            }}>
              {t('lightmeter.brightness', { value: lum })}
            </div>
          )}
        </div>

        {/* Hidden sampling canvas */}
        <canvas
          ref={canvasRef}
          width={SAMPLE_W}
          height={SAMPLE_H}
          style={{ display: 'none' }}
        />

        {/* Reading result */}
        {running && lum != null && bucket ? (
          <div style={{ marginTop: '16px' }}>
            {/* Bucket headline */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <span style={{ fontSize: '24px', lineHeight: 1 }}>{bucket.emoji}</span>
              <div>
                <p style={{
                  margin:     0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 500,
                  fontSize:   '20px',
                  color:      bucket.color,
                  lineHeight: 1.15,
                }}>
                  {t(bucket.nameKey)}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--muted)' }}>
                  {t('lightmeter.estLux', { lux: bucket.lux.toLocaleString() })} · {t(bucket.luxKey)}
                </p>
              </div>
            </div>

            {/* Gauge bar */}
            <div style={{
              height:       '12px',
              borderRadius: '99px',
              background:   '#e7e4dc',
              overflow:     'hidden',
            }}>
              <div style={{
                width:        `${barPct}%`,
                height:       '100%',
                background:   bucket.color,
                borderRadius: '99px',
                transition:   'width 0.25s ease, background 0.25s ease',
              }} />
            </div>
          </div>
        ) : null}
      </div>

      {/* ── Plant suggestions for the current bucket ───────────────────────── */}
      {running && bucket && (
        <div style={card({ padding: '16px 20px' })}>
          <span style={labelStyle}>{t('lightmeter.goodForTitle')}</span>
          <div style={{
            display:      'flex',
            alignItems:   'center',
            gap:          '10px',
            background:   'var(--green-light)',
            borderRadius: 'var(--radius)',
            padding:      '14px 16px',
          }}>
            <span style={{ fontSize: '20px', flexShrink: 0 }}>🌿</span>
            <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, color: 'var(--green-dark)', fontWeight: 500 }}>
              {t(bucket.plantKey)}
            </p>
          </div>
        </div>
      )}

      {/* ── Start / Stop control ────────────────────────────────────────────── */}
      <div style={{ margin: '0 16px 12px' }}>
        {running ? (
          <button
            style={{ ...btnPrimary, background: '#DC2626' }}
            onClick={stopMeter}
          >
            ⏹  {t('lightmeter.stop')}
          </button>
        ) : (
          <button
            style={{ ...btnPrimary, opacity: starting ? 0.55 : 1, cursor: starting ? 'wait' : 'pointer' }}
            disabled={starting}
            onClick={startMeter}
          >
            {starting ? `🔄  ${t('lightmeter.starting')}` : `📷  ${t('lightmeter.start')}`}
          </button>
        )}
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

      {/* ── How to use + honesty disclaimer ─────────────────────────────────── */}
      <div style={card({ padding: '16px 20px' })}>
        <span style={labelStyle}>{t('lightmeter.howToTitle')}</span>
        <ol style={{ margin: '0 0 14px', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li style={{ fontSize: '14px', lineHeight: 1.55, color: 'var(--text)' }}>{t('lightmeter.howStep1')}</li>
          <li style={{ fontSize: '14px', lineHeight: 1.55, color: 'var(--text)' }}>{t('lightmeter.howStep2')}</li>
          <li style={{ fontSize: '14px', lineHeight: 1.55, color: 'var(--text)' }}>{t('lightmeter.howStep3')}</li>
        </ol>
        <div style={{
          display:      'flex',
          gap:          '10px',
          background:   '#FEF3C7',
          borderRadius: 'var(--radius)',
          padding:      '14px 16px',
        }}>
          <span style={{ fontSize: '18px', flexShrink: 0 }}>ℹ️</span>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.6, color: '#78350F' }}>
            {t('lightmeter.disclaimer')}
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
