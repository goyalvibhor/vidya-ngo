import { supabase } from './supabaseClient'

export interface VolunteerProfile {
  id: string
  name: string
  site_id: string | null
  role: 'volunteer' | 'admin'
}

const PROFILE_CACHE_KEY = 'vidya_volunteer_profile'

function cacheProfile(profile: VolunteerProfile) {
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile))
  } catch {
    // Storage may be unavailable (private mode / quota); cache is best-effort.
  }
}

function readCachedProfile(): VolunteerProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY)
    return raw ? (JSON.parse(raw) as VolunteerProfile) : null
  } catch {
    return null
  }
}

export function clearCachedProfile() {
  try {
    localStorage.removeItem(PROFILE_CACHE_KEY)
  } catch {
    // ignore
  }
}

export async function getCurrentVolunteerProfile(): Promise<VolunteerProfile | null> {
  if (!supabase) return null

  // getSession() reads from local storage without a network call, so it
  // resolves the signed-in user even when the device is offline. (getUser()
  // validates against the server and would fail in the field.)
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user) return null

  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, site_id, role')
      .eq('id', user.id)
      .maybeSingle()

    if (error) throw error
    if (data) cacheProfile(data as VolunteerProfile)
    return data as VolunteerProfile | null
  } catch (err) {
    // Offline or transient failure: fall back to the last profile we fetched
    // for this user so a signed-in volunteer is not locked out in the field.
    const cached = readCachedProfile()
    if (cached && cached.id === user.id) return cached
    throw err
  }
}
