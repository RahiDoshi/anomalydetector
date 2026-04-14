// ================================================================
//  supabase.js — Supabase browser client
//  Falls back to a mock auth client when keys are not configured.
// ================================================================

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL  || ''
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

const IS_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON)

// ── Production client ─────────────────────────────────────────
let supabase = null
if (IS_CONFIGURED) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON)
  console.log('[Supabase] Connected to Supabase.')
} else {
  console.warn('[Supabase] No credentials found → running in DEMO MODE.')
  console.warn('[Supabase] Copy frontend/.env.example → frontend/.env and fill in keys.')
}

// ── Demo/mock auth (localStorage) ────────────────────────────
const DEMO_KEY = 'anomaly_demo_user'

const mockAuth = {
  getUser: async () => {
    const stored = localStorage.getItem(DEMO_KEY)
    if (!stored) return { data: { user: null }, error: null }
    return { data: { user: JSON.parse(stored) }, error: null }
  },
  signInWithPassword: async ({ email, password }) => {
    if (!email) return { error: { message: 'Email is required' } }
    const user = { id: `demo-${email}`, email, role: 'demo' }
    localStorage.setItem(DEMO_KEY, JSON.stringify(user))
    return { data: { user }, error: null }
  },
  signUp: async ({ email, password }) => {
    if (!email) return { error: { message: 'Email is required' } }
    const user = { id: `demo-${email}`, email, role: 'demo' }
    localStorage.setItem(DEMO_KEY, JSON.stringify(user))
    return { data: { user }, error: null }
  },
  signOut: async () => {
    localStorage.removeItem(DEMO_KEY)
    return { error: null }
  },
  onAuthStateChange: (callback) => {
    // Demo: fire once with current user
    const stored = localStorage.getItem(DEMO_KEY)
    const user   = stored ? JSON.parse(stored) : null
    setTimeout(() => callback('INITIAL_SESSION', { user }), 0)
    return { data: { subscription: { unsubscribe: () => {} } } }
  },
}

export const auth = IS_CONFIGURED ? supabase?.auth : mockAuth
export const isDemoMode = !IS_CONFIGURED

export const signInWithGoogle = async () => {
  if (isDemoMode) {
    console.warn("Google Sign-In is not supported in demo mode.");
    return { error: new Error("Demo mode active") };
  }
  return await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/dashboard`,
    }
  });
}

export default supabase
