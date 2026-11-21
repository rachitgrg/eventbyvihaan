import { createClient } from '@supabase/supabase-js'
import { createDemoClient } from './demo'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const hasKeys = Boolean(url && anonKey)

// Demo mode: local `npm run dev` without Supabase keys uses fake in-memory data.
// `import.meta.env.DEV` is false in production builds, so the demo code is removed.
export const demo = import.meta.env.DEV && !hasKeys

export const configured = hasKeys || demo

// Anon key only: every query is limited by RLS to what an aal2 admin may do.
export const supabase = demo
  ? createDemoClient()
  : hasKeys
    ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
    : null

export const MEDIA_BUCKET = 'media'
