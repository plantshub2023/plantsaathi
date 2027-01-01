// Cloud auth + sync for PlantSaathi.
//
// Login is OPTIONAL — the app works fully as a guest (localStorage
// only). Signing in adds cross-device backup/sync: the whole garden
// is pushed to the server as one JSON blob (last-write-wins) and
// pulled back on the next sign-in.
//
// Talks to /api/auth.php (PHP + MySQL on Hostinger). Bearer token +
// email are kept in localStorage under authToken / authEmail.

const API = '/api/auth.php'

// Every localStorage key that makes up "the garden". Synced as a blob.
const SYNC_KEYS = [
  'user',
  'plants',
  'wishlist',
  'locations',
  'customLocations_v2',
  'finderSession',
  'careLog',
  'lang',
]

export function isLoggedIn()  { return !!localStorage.getItem('authToken') }
export function getAuthEmail() { return localStorage.getItem('authEmail') }

// Collect the synced keys into a plain object of raw strings.
function snapshot() {
  const data = {}
  for (const k of SYNC_KEYS) {
    const v = localStorage.getItem(k)
    if (v != null) data[k] = v
  }
  return data
}

// Write a server blob back into localStorage.
function hydrate(data) {
  if (!data) return
  for (const k of SYNC_KEYS) {
    if (data[k] != null) localStorage.setItem(k, data[k])
  }
}

// ── Debounced push ────────────────────────────────────────────────
// Called after every local write (wired into useStorage). Coalesces
// rapid edits into one network call ~1.5s after the last change.
let syncTimer = null
export function scheduleSync() {
  if (!isLoggedIn()) return
  clearTimeout(syncTimer)
  syncTimer = setTimeout(() => { pushSync() }, 1500)
}

export async function pushSync() {
  const token = localStorage.getItem('authToken')
  if (!token) return
  try {
    await fetch(`${API}?action=sync`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify({ data: snapshot() }),
    })
  } catch {
    // Offline / server down — local data is still safe; next change retries.
  }
}

export async function pullSync() {
  const token = localStorage.getItem('authToken')
  if (!token) return false
  try {
    const res = await fetch(`${API}?action=pull`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return false
    const { data } = await res.json()
    hydrate(data)
    return true
  } catch {
    return false
  }
}

// ── Login / register / logout ─────────────────────────────────────

export async function login(email, password) {
  const res  = await fetch(`${API}?action=login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, password }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(body.error || 'Sign in failed')
  localStorage.setItem('authToken', body.token)
  localStorage.setItem('authEmail', body.email)
  // Server is the source of truth on sign-in — pull its garden down.
  hydrate(body.data)
  return body
}

export async function register(email, password) {
  const res  = await fetch(`${API}?action=register`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, password }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(body.error || 'Could not create account')
  localStorage.setItem('authToken', body.token)
  localStorage.setItem('authEmail', body.email)
  // Brand-new account — push the guest's existing garden up so it's
  // migrated to the account instead of lost.
  await pushSync()
  return body
}

export async function logout() {
  const token = localStorage.getItem('authToken')
  try {
    await fetch(`${API}?action=logout`, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch {
    // Even if the network call fails, clear the local session.
  }
  localStorage.removeItem('authToken')
  localStorage.removeItem('authEmail')
}
