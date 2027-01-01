import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { PLANTS } from '../data/plants.js'
import { useStorage } from '../hooks/useStorage.js'
import { trackPlantAdded } from '../utils/analytics.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useT } from '../i18n/index.jsx'

// ─── Photo → base64 helper ────────────────────────────────────────────────────
// Stage 1: FileReader reads the raw file into a base64 data URL.
// Stage 2: canvas resizes it to ≤800px JPEG 80% to fit localStorage.
// If canvas fails for any reason, the raw FileReader base64 is returned.

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = e => resolve(e.target.result)
    reader.onerror = () => reject(new Error('FileReader failed'))
    reader.readAsDataURL(file)
  })
}

async function toBase64(file, maxPx = 800) {
  const raw = await readFileAsBase64(file)          // FileReader → data URL
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image()
      i.onload  = () => res(i)
      i.onerror = rej
      i.src = raw
    })
    const ratio  = Math.min(maxPx / img.width, maxPx / img.height, 1)
    const w      = Math.round(img.width  * ratio)
    const h      = Math.round(img.height * ratio)
    const canvas = document.createElement('canvas')
    canvas.width  = w
    canvas.height = h
    canvas.getContext('2d').drawImage(img, 0, 0, w, h)
    return canvas.toDataURL('image/jpeg', 0.8)      // compressed base64
  } catch {
    return raw                                       // fallback: raw base64
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AddPlant() {
  const { t } = useT()
  usePageTitle(t('addplant.pageTitle'))
  const [step,         setStep]         = useState(1)
  const [photo,        setPhoto]        = useState(null)   // base64 | null
  const [name,         setName]         = useState('')
  const [emoji,        setEmoji]        = useState('🌿')
  const [notes,        setNotes]        = useState('')
  const [waterDays,    setWaterDays]    = useState(undefined)  // from catalog pick
  const [category,     setCategory]     = useState(undefined)  // from catalog pick
  const [nameFocused,  setNameFocused]  = useState(false)
  const [notesFocused, setNotesFocused] = useState(false)

  const cameraInputRef  = useRef(null)
  const galleryInputRef = useRef(null)
  const navigate = useNavigate()
  const { addPlant } = useStorage()

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const b64 = await toBase64(file)
    setPhoto(b64)
  }

  function handlePlantPick(e) {
    const plant = PLANTS.find(p => p.id === e.target.value)
    if (plant) {
      setName(plant.name)
      setEmoji(plant.emoji)
      setWaterDays(plant.waterDays)
      setCategory(plant.category)
    }
  }

  function goBack() {
    if (step === 1) navigate('/garden')
    else setStep(s => s - 1)
  }

  function handleComplete() {
    const trimmedName = name.trim()
    const newPlant = addPlant({
      name:  trimmedName,
      emoji,
      notes: notes.trim(),
      photo,
      waterDays,
      category,
    })

    // Analytics: distinguish catalog vs free-text by matching against the
    // public PLANTS catalog. Free-text names may contain PII, so we send a
    // sentinel value instead of the user's input.
    const isCatalogName = PLANTS.some(p => p.name === trimmedName)
    if (isCatalogName) {
      trackPlantAdded(trimmedName, 'catalog')
    } else {
      trackPlantAdded('free_text_plant', 'free_text')
    }

    navigate(`/recommended-plan/${newPlant.id}`)
  }

  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  // ─── Shared style tokens ──────────────────────────────────────────────────

  const page = {
    height:         '100svh',
    display:        'flex',
    flexDirection:  'column',
    overflow:       'hidden',
    background:     'var(--cream)',
    fontFamily:     'var(--font-body)',
    color:          'var(--text)',
  }

  const scrollArea = {
    flex:                    1,
    overflowY:               'auto',
    padding:                 '16px 24px 8px',
    WebkitOverflowScrolling: 'touch',
  }

  const footer = {
    padding:     '16px 24px 36px',
    background:  'var(--cream)',
    borderTop:   '1px solid var(--border)',
    flexShrink:  0,
  }

  const backBtn = {
    display:      'block',
    background:   'none',
    border:       'none',
    padding:      '8px 0',
    marginBottom: '20px',
    fontSize:     '22px',
    lineHeight:   1,
    cursor:       'pointer',
    color:        'var(--text)',
  }

  const h1 = {
    fontFamily: 'var(--font-display)',
    fontWeight: 500,
    fontSize:   '26px',
    margin:     '0 0 8px',
    color:      'var(--text)',
  }

  const sub = {
    fontSize:    '15px',
    color:       'var(--muted)',
    lineHeight:  1.5,
    margin:      '0 0 28px',
  }

  const labelStyle = {
    display:       'block',
    fontSize:      '12px',
    fontWeight:    500,
    color:         'var(--muted)',
    marginBottom:  '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
  }

  function inputStyle(focused) {
    return {
      width:       '100%',
      padding:     '14px 16px',
      fontSize:    '16px',
      fontFamily:  'var(--font-body)',
      color:       'var(--text)',
      background:  '#fff',
      border:      `1.5px solid ${focused ? 'var(--green)' : 'var(--border)'}`,
      borderRadius: '12px',
      outline:     'none',
      boxSizing:   'border-box',
      transition:  'border-color 0.2s',
    }
  }

  const btnPrimary = {
    width:       '100%',
    padding:     '16px',
    fontSize:    '16px',
    fontWeight:  500,
    fontFamily:  'var(--font-body)',
    color:       '#fff',
    background:  'var(--green)',
    border:      'none',
    borderRadius: 'var(--radius)',
    cursor:      'pointer',
  }

  const progressDots = (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
      {[1, 2, 3].map(n => (
        <div key={n} style={{
          width:        '8px',
          height:       '8px',
          borderRadius: '50%',
          background:   n === step ? 'var(--green)' : 'var(--border)',
          transform:    n === step ? 'scale(1.3)' : 'scale(1)',
          transition:   'all 0.25s ease',
        }} />
      ))}
    </div>
  )

  // ─── Step 1 — Photo ───────────────────────────────────────────────────────

  if (step === 1) return (
    <div style={page}>
      <div style={scrollArea}>

        <button style={backBtn} onClick={goBack}>←</button>

        <h1 style={h1}>{t('addplant.step1.title')}</h1>
        <p style={sub}>{t('addplant.step1.subtitle')}</p>

        {/* Upload zone */}
        <div
          style={{
            height:         '240px',
            borderRadius:   'var(--radius)',
            border:         photo ? 'none' : '2px dashed var(--border)',
            background:     photo ? 'transparent' : 'var(--green-light)',
            display:        'flex',
            flexDirection:  'column',
            alignItems:     'center',
            justifyContent: 'center',
            cursor:         'default',
            overflow:       'hidden',
            transition:     'background 0.2s',
            position:       'relative',
          }}
        >
          {photo ? (
            <>
              <img
                src={photo}
                alt={t('addplant.photoAlt')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                onClick={() => setPhoto(null)}
                style={{
                  position:     'absolute',
                  bottom:       '12px',
                  right:        '12px',
                  background:   'rgba(0,0,0,0.55)',
                  color:        '#fff',
                  border:       'none',
                  borderRadius: '99px',
                  padding:      '6px 14px',
                  fontSize:     '13px',
                  fontFamily:   'var(--font-body)',
                  fontWeight:   500,
                  cursor:       'pointer',
                }}
              >
                {t('addplant.retake')}
              </button>
            </>
          ) : (
            <>
              <span style={{ fontSize: '40px', marginBottom: '10px' }}>🌿</span>
              <p style={{ margin: '0 0 4px', fontWeight: 500, fontSize: '15px', color: 'var(--green-dark)' }}>
                {t('addplant.addPhotoTitle')}
              </p>
              <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--muted)' }}>
                {t('addplant.optional')}
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  style={{
                    flex:         1,
                    padding:      '12px',
                    background:   'var(--green)',
                    color:        '#fff',
                    border:       'none',
                    borderRadius: '12px',
                    fontSize:     '14px',
                    fontWeight:   500,
                    cursor:       'pointer',
                    fontFamily:   'var(--font-body)',
                  }}
                >
                  {t('addplant.clickPhoto')}
                </button>
                <button
                  onClick={() => galleryInputRef.current?.click()}
                  style={{
                    flex:         1,
                    padding:      '12px',
                    background:   '#fff',
                    color:        'var(--green)',
                    border:       '1.5px solid var(--green)',
                    borderRadius: '12px',
                    fontSize:     '14px',
                    fontWeight:   500,
                    cursor:       'pointer',
                    fontFamily:   'var(--font-body)',
                  }}
                >
                  {t('addplant.addPhoto')}
                </button>
              </div>
            </>
          )}
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handleFile}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFile}
        />

      </div>

      <div style={footer}>
        <button style={btnPrimary} onClick={() => setStep(2)}>
          {t('addplant.next')}
        </button>
        {progressDots}
      </div>
    </div>
  )

  // ─── Step 2 — Details ─────────────────────────────────────────────────────

  if (step === 2) return (
    <div style={page}>
      <div style={scrollArea}>

        <button style={backBtn} onClick={goBack}>←</button>

        <h1 style={h1}>{t('addplant.step2.title')}</h1>
        <p style={sub}>{t('addplant.step2.subtitle')}</p>

        {/* Free-text name */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>{t('addplant.nameLabel')}</label>
          <input
            style={inputStyle(nameFocused)}
            type="text"
            placeholder={t('addplant.namePlaceholder')}
            value={name}
            onChange={e => setName(e.target.value)}
            onFocus={() => setNameFocused(true)}
            onBlur={() => setNameFocused(false)}
            autoFocus
          />
        </div>

        {/* Common plant picker */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>{t('addplant.chooseLabel')}</label>
          <div style={{
            position:     'relative',
            background:   '#fff',
            border:       '1.5px solid var(--border)',
            borderRadius: '12px',
            overflow:     'hidden',
          }}>
            <select
              defaultValue=""
              onChange={handlePlantPick}
              style={{
                width:              '100%',
                padding:            '14px 40px 14px 16px',
                fontSize:           '15px',
                fontFamily:         'var(--font-body)',
                color:              'var(--text)',
                background:         'transparent',
                border:             'none',
                outline:            'none',
                appearance:         'none',
                WebkitAppearance:   'none',
                cursor:             'pointer',
              }}
            >
              <option value="" disabled>{t('addplant.choosePlaceholder')}</option>
              {PLANTS.map(p => (
                <option key={p.id} value={p.id}>{p.emoji}  {p.name}</option>
              ))}
            </select>
            <span style={{
              position:       'absolute',
              right:          '16px',
              top:            '50%',
              transform:      'translateY(-50%)',
              pointerEvents:  'none',
              color:          'var(--muted)',
              fontSize:       '11px',
            }}>
              ▼
            </span>
          </div>
        </div>

        {/* Notes */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>
            {t('addplant.notesLabel')}{' '}
            <span style={{ textTransform: 'none', fontWeight: 400, opacity: 0.65 }}>
              {t('addplant.notesOptional')}
            </span>
          </label>
          <textarea
            style={{
              ...inputStyle(notesFocused),
              height:     '96px',
              resize:     'none',
              lineHeight: 1.5,
            }}
            placeholder={t('addplant.notesPlaceholder')}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            onFocus={() => setNotesFocused(true)}
            onBlur={() => setNotesFocused(false)}
          />
        </div>

      </div>

      <div style={footer}>
        <button
          style={{ ...btnPrimary, ...(name.trim() === '' ? { opacity: 0.35, cursor: 'not-allowed' } : {}) }}
          disabled={name.trim() === ''}
          onClick={() => setStep(3)}
        >
          {t('addplant.next')}
        </button>
        {progressDots}
      </div>
    </div>
  )

  // ─── Step 3 — Confirm ─────────────────────────────────────────────────────

  return (
    <div style={page}>
      <div style={scrollArea}>

        <button style={backBtn} onClick={goBack}>←</button>

        <h1 style={{ ...h1, marginBottom: '24px' }}>{t('addplant.step3.title')}</h1>

        {/* Preview card */}
        <div style={{
          background:   '#fff',
          border:       '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          overflow:     'hidden',
        }}>
          {/* Photo or emoji placeholder */}
          <div style={{
            height:         '200px',
            background:     photo ? '#111' : 'var(--green-light)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            overflow:       'hidden',
          }}>
            {photo ? (
              <img
                src={photo}
                alt={name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: '72px' }}>{emoji}</span>
            )}
          </div>

          {/* Plant info */}
          <div style={{ padding: '18px 20px' }}>
            <p style={{
              fontFamily:  'var(--font-display)',
              fontWeight:  500,
              fontSize:    '22px',
              margin:      '0 0 6px',
              color:       'var(--text)',
            }}>
              {name}
            </p>
            <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>
              {t('addplant.addedToday', { date: today })}
            </p>
            {notes.trim() && (
              <p style={{
                fontSize:   '14px',
                color:      'var(--muted)',
                margin:     '12px 0 0',
                lineHeight: 1.55,
                fontStyle:  'italic',
              }}>
                "{notes.trim()}"
              </p>
            )}
          </div>
        </div>

      </div>

      <div style={footer}>
        <button style={btnPrimary} onClick={handleComplete}>
          {t('addplant.addToGarden')}
        </button>
        {progressDots}
      </div>
    </div>
  )
}
