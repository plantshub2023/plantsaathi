import {
  getDefaultReminders,
  markReminderDone,
  toDateKey,
} from '../utils/reminders.js'
import { scheduleSync } from '../utils/cloudSync.js'
import { recordCareAction } from '../utils/gamification.js'

// ─── Migration ────────────────────────────────────────────────────────────────
// Plants saved before the reminders refactor have a top-level lastWatered ISO
// string and no reminders object. Convert lastWatered → reminders.watering
// .lastCompleted (as YYYY-MM-DD), build defaults for the other five types,
// drop the legacy field. Idempotent — already-migrated plants pass through.

function migratePlant(plant) {
  let next    = plant
  let changed = false

  // ── Migration 1: legacy lastWatered → reminders.watering.lastCompleted ────
  if (!next.reminders) {
    const reminders = getDefaultReminders(next)
    if (next.lastWatered) {
      reminders.watering.lastCompleted = toDateKey(next.lastWatered)
    }
    const { lastWatered, ...rest } = next
    next    = { ...rest, reminders }
    changed = true
  }

  // ── Migration 2: ensure careGuide fields are never undefined ──────────────
  // If a plant has a careGuide block (from a Care Plan generated before a
  // given field existed), pin missing fields to null so reads don't trip on
  // undefined. Idempotent — once null, the check passes through.
  if (next.careGuide) {
    const cg    = next.careGuide
    const needs = cg.soilMix                  === undefined
               || cg.fertilizerSchedule       === undefined
               || cg.conditionFertilizer      === undefined
               || cg.conditionFertilizerDate  === undefined
               || cg.conditionFertilizerScore === undefined
    if (needs) {
      next = {
        ...next,
        careGuide: {
          ...cg,
          soilMix:                  cg.soilMix                  === undefined ? null : cg.soilMix,
          fertilizerSchedule:       cg.fertilizerSchedule       === undefined ? null : cg.fertilizerSchedule,
          conditionFertilizer:      cg.conditionFertilizer      === undefined ? null : cg.conditionFertilizer,
          conditionFertilizerDate:  cg.conditionFertilizerDate  === undefined ? null : cg.conditionFertilizerDate,
          conditionFertilizerScore: cg.conditionFertilizerScore === undefined ? null : cg.conditionFertilizerScore,
        },
      }
      changed = true
    }
  }

  return { plant: next, changed }
}

function migratePlants(plants) {
  let changed = false
  const migrated = plants.map(p => {
    const result = migratePlant(p)
    if (result.changed) changed = true
    return result.plant
  })
  return { plants: migrated, changed }
}

// ─── User zone migration ─────────────────────────────────────────────────────
// Z15 ("Tropical Semi-Arid") was retired in May 2026 — former Z15 cities
// were redistributed to Z13 / Z18 / Z12 (see zones.js). Any user whose stored
// zone is still 'Z15' is remapped to Z18 (the largest replacement bucket).
// Idempotent — once user.zone !== 'Z15', subsequent calls return the user
// untouched. Persistence is handled by the caller (see getUser below).

function migrateUserZone(user) {
  if (!user || user.zone !== 'Z15') return user
  user.zone     = 'Z18'
  user.zoneName = 'Tropical Hot Semi-Arid'
  if (import.meta.env.DEV) {
    console.log('🔄 Migrated user zone Z15 → Z18 (city:', user.city, ')')
  }
  return user
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useStorage() {

  function saveUser(userData) {
    localStorage.setItem('user', JSON.stringify(userData));
    scheduleSync();
  }

  function getUser() {
    const data = localStorage.getItem('user');
    if (!data) return null;
    const raw    = JSON.parse(data);
    const wasZ15 = raw?.zone === 'Z15';
    const user   = migrateUserZone(raw);
    if (wasZ15) saveUser(user);   // persist migration so it only runs once per device
    return user;
  }

  function hasUser() {
    return !!localStorage.getItem('user');
  }

  function clearUser() {
    localStorage.removeItem('user');
    scheduleSync();
  }

  function savePlants(plants) {
    localStorage.setItem('plants', JSON.stringify(plants));
    scheduleSync();
  }

  function getPlants() {
    const data = localStorage.getItem('plants');
    if (!data) return [];
    const raw = JSON.parse(data);
    const { plants, changed } = migratePlants(raw);
    if (changed) savePlants(plants);
    return plants;
  }

  function addPlant(plant) {
    const plants = getPlants();
    const reminders = getDefaultReminders(plant);
    const todayKey = toDateKey(new Date());
    // Seed all enabled reminders to today so a brand-new plant starts healthy
    // instead of firing 5 overdue alerts on Day 1.
    for (const r of Object.values(reminders)) {
      if (r && !r.lastCompleted) r.lastCompleted = todayKey;
    }
    const newPlant = {
      ...plant,
      id: 'plant_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      addedDate: new Date().toISOString(),
      reminders,
      diagnoses: [],
    };
    plants.push(newPlant);
    savePlants(plants);
    return newPlant;
  }

  function updatePlant(plantId, updates) {
    const plants = getPlants();
    const index = plants.findIndex(p => p.id === plantId);
    if (index !== -1) {
      plants[index] = { ...plants[index], ...updates };
      savePlants(plants);
    }
  }

  function deletePlant(plantId) {
    const plants = getPlants();
    savePlants(plants.filter(p => p.id !== plantId));
  }

  function markReminder(plantId, type) {
    const plants = getPlants();
    const index = plants.findIndex(p => p.id === plantId);
    if (index === -1) return;
    plants[index] = markReminderDone(plants[index], type);
    savePlants(plants);
    recordCareAction();   // gamification: log a care action for today's streak
  }

  function waterPlant(plantId) {
    markReminder(plantId, 'watering');
  }

  function saveDiagnosis(plantId, diagnosis) {
    const plants = getPlants();
    const index = plants.findIndex(p => p.id === plantId);
    if (index !== -1) {
      if (!plants[index].diagnoses) plants[index].diagnoses = [];
      plants[index].diagnoses.unshift({
        ...diagnosis,
        date: new Date().toISOString(),
      });
      savePlants(plants);
    }
  }

  // ─── Wishlist ────────────────────────────────────────────────────────────────

  function getWishlist() {
    try { return JSON.parse(localStorage.getItem('wishlist') || '[]') }
    catch { return [] }
  }

  function saveWishlist(items) {
    localStorage.setItem('wishlist', JSON.stringify(items))
    scheduleSync()
  }

  function isInWishlist(catalogPlantId) {
    return getWishlist().some(item => item.id === catalogPlantId)
  }

  function addToWishlist(catalogPlant) {
    const items = getWishlist()
    if (items.some(item => item.id === catalogPlant.id)) return
    items.push({
      id:        catalogPlant.id,
      name:      catalogPlant.name,
      emoji:     catalogPlant.emoji,
      price:     catalogPlant.price,
      image:     catalogPlant.image,
      url:       catalogPlant.url,
      addedDate: new Date().toISOString(),
    })
    saveWishlist(items)
  }

  function removeFromWishlist(catalogPlantId) {
    saveWishlist(getWishlist().filter(item => item.id !== catalogPlantId))
  }

  // Pops the wishlist item, seeds a garden plant from it, returns the new plant
  // (or null if not found). Caller handles toasts/duplicate-name checks.
  function moveWishlistToGarden(catalogPlantId) {
    const items = getWishlist()
    const item  = items.find(i => i.id === catalogPlantId)
    if (!item) return null
    const newPlant = addPlant({
      name:           item.name,
      emoji:          item.emoji,
      photo:          null,
      notes:          '',
      category:       'general',
      locationId:     null,
      waterDays:      null,
      plantshubUrl:   item.url,
      plantshubPrice: item.price,
      fromCatalogue:  true,
    })
    saveWishlist(items.filter(i => i.id !== catalogPlantId))
    return newPlant
  }

  // ─── Smart Finder session ────────────────────────────────────────────────────
  // One slot only — overwritten on each new run. Lives at `finderSession`.
  // Shape: { date: ISO, answers: {...}, results: [{ plantId, matchScore, whyPerfect }] }

  function saveFinderSession(session) {
    localStorage.setItem('finderSession', JSON.stringify({
      ...session,
      date: new Date().toISOString(),
    }))
    scheduleSync()
  }

  // Returns null when missing or older than 7 days. Adds `daysAgo` and `count`
  // for convenience so the Home banner can render without re-deriving.
  function getFinderSession() {
    const raw = localStorage.getItem('finderSession')
    if (!raw) return null
    try {
      const session = JSON.parse(raw)
      if (!session?.date) return null
      const daysAgo = Math.floor((Date.now() - new Date(session.date).getTime()) / 86_400_000)
      if (daysAgo > 7) return null
      return { ...session, daysAgo, count: session.results?.length ?? 0 }
    } catch {
      return null
    }
  }

  function clearFinderSession() {
    localStorage.removeItem('finderSession')
  }

  // ─── Locations ───────────────────────────────────────────────────────────────

  function getLocations() {
    try { return JSON.parse(localStorage.getItem('locations') || '[]') }
    catch { return [] }
  }

  function saveLocations(locs) {
    localStorage.setItem('locations', JSON.stringify(locs))
    scheduleSync()
  }

  function addLocation(data) {
    const locs = getLocations()
    const loc = { ...data, id: 'loc_' + Date.now(), createdAt: new Date().toISOString() }
    locs.push(loc)
    saveLocations(locs)
    return loc
  }

  function updateLocation(id, updates) {
    const locs = getLocations()
    const idx  = locs.findIndex(l => l.id === id)
    if (idx !== -1) { locs[idx] = { ...locs[idx], ...updates }; saveLocations(locs) }
  }

  function deleteLocation(id) {
    saveLocations(getLocations().filter(l => l.id !== id))
  }

  return {
    saveUser, getUser, hasUser, clearUser,
    savePlants, getPlants, addPlant,
    updatePlant, deletePlant, waterPlant,
    markReminder, saveDiagnosis,
    getWishlist, isInWishlist, addToWishlist, removeFromWishlist, moveWishlistToGarden,
    getLocations, addLocation, updateLocation, deleteLocation,
    saveFinderSession, getFinderSession, clearFinderSession,
  };
}
