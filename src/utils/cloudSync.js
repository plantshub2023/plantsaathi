// Cloud auth + garden sync for PlantSaathi powered by Supabase Auth & Postgres.
//
// Login stays OPTIONAL — guests work fully offline in localStorage.
// Signing in (Google or Email/Password) syncs the garden snapshot to
// public.user_gardens (protected by strict RLS: auth.uid() = user_id).

import { supabase } from './supabase.js'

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

export function isLoggedIn() {
  return !!localStorage.getItem('authToken')
}

export function getAuthEmail() {
  return localStorage.getItem('authEmail')
}

function mirrorSession(session) {
  if (session?.access_token && session?.user) {
    localStorage.setItem('authToken', session.access_token)
    localStorage.setItem('authEmail', session.user.email || session.user.user_metadata?.email || '')
  } else {
    localStorage.removeItem('authToken')
    localStorage.removeItem('authEmail')
  }
}

function snapshot() {
  const data = {}
  for (const k of SYNC_KEYS) {
    const v = localStorage.getItem(k)
    if (v != null) data[k] = v
  }
  return data
}

function hydrate(data) {
  if (!data || typeof data !== 'object') return
  for (const k of SYNC_KEYS) {
    if (data[k] != null) localStorage.setItem(k, String(data[k]))
  }
}

// ── Debounced push ────────────────────────────────────────────────
let syncTimer = null
export function scheduleSync() {
  if (!isLoggedIn()) return
  clearTimeout(syncTimer)
  syncTimer = setTimeout(() => {
    pushSync()
  }, 1500)
}

export async function pushSync() {
  try {
    const { data: userRes } = await supabase.auth.getUser()
    const user = userRes?.user
    if (!user) return false

    const { error } = await supabase.from('user_gardens').upsert(
      {
        user_id: user.id,
        email: user.email ?? null,
        data: snapshot(),
      },
      { onConflict: 'user_id' }
    )
    return !error
  } catch {
    return false
  }
}

export async function pullSync() {
  try {
    const { data: userRes } = await supabase.auth.getUser()
    const user = userRes?.user
    if (!user) return false

    const { data: row, error } = await supabase
      .from('user_gardens')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) return false

    if (row?.data && Object.keys(row.data).length > 0) {
      hydrate(row.data)
      // Ensure a returning user who signed in on a fresh device has a valid user record
      if (!localStorage.getItem('user') && user.email) {
        const displayName = user.user_metadata?.full_name || user.email.split('@')[0]
        localStorage.setItem('user', JSON.stringify({ name: displayName, joinedDate: new Date().toISOString() }))
      }
      return true
    }

    // First-time cloud sign-in (e.g. Google OAuth): ensure user profile exists locally
    // and push their guest garden up so nothing is lost.
    if (!localStorage.getItem('user')) {
      const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Gardener'
      localStorage.setItem('user', JSON.stringify({ name: displayName, joinedDate: new Date().toISOString() }))
    }
    await pushSync()
    return true
  } catch {
    return false
  }
}

// ── Auth lifecycle listener (handles page reloads & Google OAuth redirect) ──
let authInitialized = false
export function initAuthSync() {
  if (authInitialized) return
  authInitialized = true

  supabase.auth
    .getSession()
    .then(async ({ data }) => {
      mirrorSession(data?.session || null)
      if (data?.session) {
        await pullSync()
      }
    })
    .catch(() => {})

  supabase.auth.onAuthStateChange(async (event, session) => {
    mirrorSession(session)
    if (event === 'SIGNED_IN' && session) {
      await pullSync()
    }
  })
}

// ── Login / register / Google OAuth / logout ─────────────────────

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message || 'Sign in failed')
  mirrorSession(data.session)
  await pullSync()
  return { email: data.user?.email || email }
}

export async function register(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/garden`,
    },
  })
  if (error) throw new Error(error.message || 'Could not create account')

  if (data.session) {
    mirrorSession(data.session)
    await pullSync()
    return { email: data.user?.email || email, needsEmailConfirm: false }
  }

  return { email: data.user?.email || email, needsEmailConfirm: true }
}

export async function loginWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/garden`,
    },
  })
  if (error) throw new Error(error.message || 'Google sign in failed')
}

export async function logout() {
  try {
    await supabase.auth.signOut()
  } catch {
    // ignore network errors on logout
  } finally {
    mirrorSession(null)
  }
}
