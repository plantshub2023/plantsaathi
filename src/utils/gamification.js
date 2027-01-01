// Gamification: care streaks, badges, and a "Plant Parent" level.
// All derived from local data — a lightweight careLog (days the user
// did any care action) plus the existing plants array. careLog is
// added to cloudSync SYNC_KEYS so streaks survive across devices.

import { toDateKey } from './reminders.js'

const CARE_LOG_KEY = 'careLog'

export function getCareLog() {
  try { return JSON.parse(localStorage.getItem(CARE_LOG_KEY) || '[]') }
  catch { return [] }
}

// Record that the user completed a care action today (idempotent per
// day). Called from useStorage whenever a reminder is marked done.
export function recordCareAction() {
  const today = toDateKey(new Date())
  const log   = getCareLog()
  if (!log.includes(today)) {
    log.push(today)
    localStorage.setItem(CARE_LOG_KEY, JSON.stringify(log.slice(-400))) // keep ~1yr
  }
}

// Current streak = consecutive days with a care action, ending today
// or yesterday (so it doesn't "break" until a full day is missed).
export function getStreak() {
  const log = new Set(getCareLog())
  if (log.size === 0) return 0

  const cursor = new Date()
  if (!log.has(toDateKey(cursor))) {
    // Nothing today — allow the streak to continue from yesterday.
    cursor.setDate(cursor.getDate() - 1)
    if (!log.has(toDateKey(cursor))) return 0  // missed yesterday too
  }

  let streak = 0
  while (log.has(toDateKey(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

// "Plant Parent" level from a simple XP curve (care actions + plants).
// Returns { level, name, xp, xpInLevel, xpForNext, progress }.
const LEVEL_NAMES = [
  'Seedling', 'Sprout', 'Gardener', 'Green Thumb',
  'Plant Whisperer', 'Garden Guru', 'Botanist', 'Master Mali',
]

export function getLevel(plants) {
  const xp = getCareLog().length * 10 + (plants?.length || 0) * 20

  // Thresholds grow quadratically: level n needs 50*(n-1)^2 xp.
  const xpForLevel = (n) => 50 * (n - 1) * (n - 1)
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++

  const floor   = xpForLevel(level)
  const ceil    = xpForLevel(level + 1)
  const name    = LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)]
  return {
    level,
    name,
    xp,
    xpInLevel: xp - floor,
    xpForNext: ceil - floor,
    progress:  Math.min(1, (xp - floor) / Math.max(1, ceil - floor)),
  }
}

// Badge definitions with earned state, derived from current data.
export function getBadges(plants) {
  const plantCount   = plants?.length || 0
  const careCount    = getCareLog().length
  const streak       = getStreak()
  const hasDiagnosis = !!plants?.some(p => (p.diagnoses || []).length > 0)
  const hasPhoto     = !!plants?.some(p => p.photo)

  return [
    { id: 'first_plant', icon: '🌱', label: 'First Plant',         earned: plantCount >= 1 },
    { id: 'five_plants', icon: '🪴', label: 'Green Thumb',         earned: plantCount >= 5 },
    { id: 'ten_plants',  icon: '🌳', label: 'Plant Collector',     earned: plantCount >= 10 },
    { id: 'first_care',  icon: '💧', label: 'First Care',          earned: careCount >= 1 },
    { id: 'streak_7',    icon: '🔥', label: '7-Day Streak',        earned: streak >= 7 },
    { id: 'streak_30',   icon: '⚡', label: '30-Day Streak',       earned: streak >= 30 },
    { id: 'doctor',      icon: '🩺', label: 'Plant Doctor',        earned: hasDiagnosis },
    { id: 'photographer',icon: '📸', label: 'Plant Photographer',  earned: hasPhoto },
  ]
}
