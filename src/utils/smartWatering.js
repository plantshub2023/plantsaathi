// Smart, season + climate-aware watering.
//
// The base watering interval (plant.reminders.watering.frequencyDays)
// is what the user set / the catalog seeded. This layer adjusts the
// EFFECTIVE interval for the current season and the user's climate
// zone — plants drink more in hot/dry months and far less during the
// monsoon or cool winters.
//
// Design: withSeasonalWatering() returns a *copy* of the plant with an
// adjusted watering frequencyDays. Feed that copy to the existing
// reminders.js functions (isReminderDue, getDueReminders, daysUntilDue)
// and everything just works — the core engine and stored data are
// untouched. Nothing here is persisted; it's a runtime view.

// Month index (0–11) → coarse Indian growing season.
export function seasonForMonth(month) {
  if (month >= 2 && month <= 4)  return 'summer'       // Mar–May  (hot, dry)
  if (month >= 5 && month <= 8)  return 'monsoon'      // Jun–Sep  (rain)
  if (month >= 9 && month <= 10) return 'postMonsoon'  // Oct–Nov  (ideal)
  return 'winter'                                       // Dec–Feb  (cool)
}

// Climate-zone buckets (codes from src/data/zones.js, Z1–Z18).
const HOT_ARID  = ['Z8', 'Z13', 'Z16', 'Z17', 'Z18'] // dry interiors / deserts
const COASTAL   = ['Z11', 'Z14']                      // humid coasts
const HILLY     = ['Z1', 'Z2', 'Z3', 'Z4', 'Z6']     // cool hills

// Multiplier on the base interval. <1 = water MORE often, >1 = LESS.
export function seasonFactor(season, zoneCode) {
  const arid    = HOT_ARID.includes(zoneCode)
  const coastal = COASTAL.includes(zoneCode)
  const hilly   = HILLY.includes(zoneCode)

  switch (season) {
    case 'summer':      return arid    ? 0.6 : 0.75   // peak demand
    case 'monsoon':     return coastal ? 1.6 : 1.4    // rain does the work
    case 'postMonsoon': return 1.0                     // normal
    case 'winter':      return hilly   ? 1.5 : 1.25   // slow growth, less water
    default:            return 1.0
  }
}

// Adjusted whole-day interval (never less than 1 day).
export function adjustedWateringDays(baseDays, month, zoneCode) {
  if (typeof baseDays !== 'number' || baseDays <= 0) return baseDays
  const factor = seasonFactor(seasonForMonth(month), zoneCode)
  return Math.max(1, Math.round(baseDays * factor))
}

// Return a copy of the plant with watering.frequencyDays adjusted for
// the season + zone. Other reminder types are left untouched. Returns
// the original object when there's nothing to adjust (so callers can
// use it unconditionally without churn).
export function withSeasonalWatering(plant, month, zoneCode) {
  const watering = plant?.reminders?.watering
  if (!watering || typeof watering.frequencyDays !== 'number') return plant
  const adj = adjustedWateringDays(watering.frequencyDays, month, zoneCode)
  if (adj === watering.frequencyDays) return plant
  return {
    ...plant,
    reminders: {
      ...plant.reminders,
      watering: { ...watering, frequencyDays: adj, _seasonAdjusted: true },
    },
  }
}

// A short human note explaining the current seasonal adjustment, or
// null when watering is at its baseline (post-monsoon).
export function wateringSeasonNote(month, zoneCode) {
  const season = seasonForMonth(month)
  const factor = seasonFactor(season, zoneCode)
  if (factor < 1) {
    return { icon: '🔥', text: 'Summer heat — watering more often than usual' }
  }
  if (factor > 1) {
    if (season === 'monsoon') {
      return { icon: '🌧️', text: 'Monsoon — watering less, check drainage' }
    }
    return { icon: '❄️', text: 'Cooler season — watering less than usual' }
  }
  return null
}
