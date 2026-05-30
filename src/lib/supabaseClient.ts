import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// Returns null when credentials are not configured so the app runs offline-only
// without crashing. Sync engine checks for null before any network call.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          // Persist the session to localStorage so a volunteer who signs in
          // while online stays signed in through offline field sessions.
          persistSession: true,
          // Refresh the access token automatically when connectivity allows;
          // a failed refresh offline does not drop the cached session.
          autoRefreshToken: true,
          storageKey: 'vidya_auth',
        },
      })
    : null

if (!supabase) {
  console.warn('Supabase not configured — app runs in offline-only mode. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable sync.')
}
