import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

const hasPublicKey = supabaseAnonKey?.startsWith('eyJ') || supabaseAnonKey?.startsWith('sb_publishable_')

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  hasPublicKey &&
  !/^https:\/\/your-project\.supabase\.co(?:\/|$)/i.test(supabaseUrl) &&
  !/^your-(?:anon|publishable)-key$/i.test(supabaseAnonKey),
)

export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null
