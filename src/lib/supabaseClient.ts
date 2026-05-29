import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// Returns null when credentials are not configured so the app runs offline-only
// without crashing. Sync engine checks for null before any network call.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

if (!supabase) {
  console.warn('Supabase not configured — app runs in offline-only mode. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable sync.')
}
