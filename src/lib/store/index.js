import * as demo from './demo.js'
import * as remote from './supabase.js'

const hasSupabase = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)

export const store = hasSupabase ? remote : demo
export const mode = hasSupabase ? 'supabase' : 'demo'
export const subscribe = store.subscribe
