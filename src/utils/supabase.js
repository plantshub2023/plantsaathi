import { createClient } from '@supabase/supabase-js'

// Public project URL & publishable key for PlantSaathi (Mumbai ap-south-1).
// Publishable keys are safe in browser bundles; Row Level Security enforces
// per-user isolation on every Postgres table.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://lskocofshxjmewpxussq.supabase.co'

const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_Qub0hBuOMT7uS6hmP-Cz0A_IwmDTDJF'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})
