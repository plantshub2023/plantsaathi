import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStorage } from '../hooks/useStorage.js'

export default function ManageLocation() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const { getLocations, getPlants, updatePlant } = useStorage()

  const locations = getLocations()
  const plants    = getPlants()
  const loc       = locations.find(l => l.id === id)

  // Initialise: a plant is checked if it already belongs to this location
  const [checked, setChecked] = useState(() =>
    plants.map(p => p.locationId === id)
  )

  function toggle(idx) {
    setChecked(prev => prev.map((v, i) => i === idx ? !v : v))
  }

  function handleSave() {
    plants.forEach((plant, idx) => {
      if (checked[idx]) {
        // Assign to this location (even if it was in another one)
        if (plant.locationId !== id) {
          updatePlant(plant.id, { locationId: id })
        }
      } else {
        // Unchecked: only remove if it was THIS location's plant
        if (plant.locationId === id) {
          updatePlant(plant.id, { locationId: undefined })
        }
        // belongs to other location → leave alone
      }
    })
    navigate(-1)
  }

  // ── Styles ────────────────────────────────────────────────────────────────

  const page = {
    minHeight:      '100svh',
    background:     'var(--cream)',
    fontFamily:     'var(--font-body)',
    color:          'var(--text)',
    paddingBottom:  plants.length > 0 ? '96px' : '32px',
  }

  const header = {
    display:        'flex',
    alignItems:     'center',
    gap:            '12px',
    padding:        '16px 20px 12px',
    borderBottom:   '1px solid var(--border)',
    background:     'var(--cream)',
  }

  const backBtn = {
    background:   'none',
    border:       'none',
    fontSize:     '22px',
    lineHeight:   1,
    cursor:       'pointer',
    color:        'var(--text)',
    padding:      '4px',
    flexShrink:   0,
  }

  const titleWrap = {
    display:    'flex',
    alignItems: 'center',
    gap:        '8px',
    flex:       1,
    minWidth:   0,
  }

  const saveBar = {
    position:        'fixed',
    bottom:          0,
    left:            '50%',
    transform:       'translateX(-50%)',
    width:           '100%',
    maxWidth:        '390px',
    padding:         '16px 20px',
    background:      'var(--cream)',
    borderTop:       '1px solid var(--border)',
    boxSizing:       'border-box',
  }

  // ── Empty state ───────────────────────────────────────────────────────────

  if (plants.length === 0) return (
    <div style={page}>
      <div style={header}>
        <button style={backBtn} onClick={() => navigate(-1)} aria-label="Back">←</button>
        <div style={titleWrap}>
          <span style={{ fontSize: '22px', lineHeight: 1 }}>{loc?.icon ?? '📍'}</span>
          <span style={{
            fontFamily:   'var(--font-display)',
            fontWeight:   500,
            fontSize:     '20px',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
            whiteSpace:   'nowrap',
          }}>
            {loc?.name ?? 'Location'}
          </span>
        </div>
      </div>

      <div style={{
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        padding:        '80px 32px',
        textAlign:      'center',
        gap:            '12px',
      }}>
        <span style={{ fontSize: '40px' }}>🪴</span>
        <p style={{ fontWeight: 600, fontSize: '16px', margin: 0, color: 'var(--text)' }}>
          No plants yet
        </p>
        <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
          Add plants from Garden first
        </p>
      </div>
    </div>
  )

  // ── Plant list ────────────────────────────────────────────────────────────

  return (
    <div style={page}>

      {/* Header */}
      <div style={header}>
        <button style={backBtn} onClick={() => navigate(-1)} aria-label="Back">←</button>
        <div style={titleWrap}>
          <span style={{ fontSize: '22px', lineHeight: 1 }}>{loc?.icon ?? '📍'}</span>
          <span style={{
            fontFamily:   'var(--font-display)',
            fontWeight:   500,
            fontSize:     '20px',
            overflow:     'hidden',
            textOverflow: 'ellipsis',
            whiteSpace:   'nowrap',
          }}>
            {loc?.name ?? 'Location'}
          </span>
        </div>
      </div>

      {/* Subtitle */}
      <p style={{
        fontSize:    '13px',
        color:       'var(--muted)',
        margin:      '0',
        padding:     '10px 20px 4px',
      }}>
        Select plants for this location
      </p>

      {/* Plant rows */}
      <div style={{ padding: '4px 0' }}>
        {plants.map((plant, idx) => {
          const isChecked      = checked[idx]
          const assignedElsewhere = !isChecked && plant.locationId && plant.locationId !== id
          const otherLoc       = assignedElsewhere
            ? locations.find(l => l.id === plant.locationId)
            : null

          return (
            <button
              key={plant.id}
              type="button"
              onClick={() => toggle(idx)}
              style={{
                display:        'flex',
                alignItems:     'center',
                gap:            '14px',
                width:          '100%',
                padding:        '14px 20px',
                background:     isChecked ? 'var(--green-light)' : 'transparent',
                border:         'none',
                borderBottom:   '1px solid var(--border)',
                cursor:         'pointer',
                textAlign:      'left',
                fontFamily:     'var(--font-body)',
                boxSizing:      'border-box',
              }}
            >
              {/* Thumbnail */}
              <div style={{
                width:          '40px',
                height:         '40px',
                borderRadius:   '10px',
                overflow:       'hidden',
                flexShrink:     0,
                background:     'var(--green-light)',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
              }}>
                {plant.photo ? (
                  <img
                    src={plant.photo}
                    alt={plant.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ fontSize: '22px', lineHeight: 1 }}>{plant.emoji}</span>
                )}
              </div>

              {/* Name + badge */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  margin:       0,
                  fontSize:     '15px',
                  fontWeight:   500,
                  color:        'var(--text)',
                  overflow:     'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace:   'nowrap',
                }}>
                  {plant.emoji} {plant.name}
                </p>
                {assignedElsewhere && (
                  <span style={{
                    display:      'inline-block',
                    marginTop:    '4px',
                    fontSize:     '11px',
                    fontWeight:   500,
                    color:        'var(--muted)',
                    background:   '#f0ede6',
                    borderRadius: '99px',
                    padding:      '2px 8px',
                  }}>
                    {otherLoc ? `${otherLoc.icon} ${otherLoc.name}` : 'assigned elsewhere'}
                  </span>
                )}
              </div>

              {/* Checkbox circle */}
              <div style={{
                width:          '28px',
                height:         '28px',
                borderRadius:   '50%',
                border:         `2px solid ${isChecked ? 'var(--green)' : 'var(--border)'}`,
                background:     isChecked ? 'var(--green)' : '#fff',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                flexShrink:     0,
                transition:     'all 0.15s',
              }}>
                {isChecked && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7L5.5 10L11.5 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Sticky Save bar */}
      <div style={saveBar}>
        <button
          onClick={handleSave}
          style={{
            width:        '100%',
            padding:      '15px',
            fontSize:     '16px',
            fontWeight:   500,
            fontFamily:   'var(--font-body)',
            color:        '#fff',
            background:   'var(--green)',
            border:       'none',
            borderRadius: 'var(--radius)',
            cursor:       'pointer',
          }}
        >
          Save
        </button>
      </div>

    </div>
  )
}
