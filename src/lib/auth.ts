import { supabase } from './supabaseClient'

export interface VolunteerProfile {
  id: string
  name: string
  site_id: string | null
  role: 'volunteer' | 'admin'
}

export async function getCurrentVolunteerProfile(): Promise<VolunteerProfile | null> {
  if (!supabase) return null

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('users')
    .select('id, name, site_id, role')
    .in('role', ['volunteer', 'admin'])
    .maybeSingle()

  if (error) throw error
  return data as VolunteerProfile | null
}
