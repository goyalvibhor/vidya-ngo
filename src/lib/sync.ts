import { db } from './db'
import { getCurrentVolunteerProfile, type VolunteerProfile } from './auth'
import { supabase } from './supabaseClient'
import {
  ACTIVITY_TABLES,
  REFERENCE_TABLES,
  syncOnce,
  type ActivityTable,
  type PushContext,
  type ReferenceTable,
  type SyncRemote,
  type SyncStore,
} from './syncCore'

export const SYNC_STATUS_EVENT = 'vidya-sync-status'
const LAST_SYNC_ERROR_KEY = 'vidya_last_sync_error'

let isSyncing = false

function notifySyncStatus() {
  window.dispatchEvent(new Event(SYNC_STATUS_EVENT))
}

function setLastSyncError(message: string | null) {
  if (message) {
    localStorage.setItem(LAST_SYNC_ERROR_KEY, message)
  } else {
    localStorage.removeItem(LAST_SYNC_ERROR_KEY)
  }
  notifySyncStatus()
}

export function getLastSyncError(): string | null {
  return localStorage.getItem(LAST_SYNC_ERROR_KEY)
}

function remoteTableName(table: ActivityTable | ReferenceTable): string {
  return table === 'reference_subjects' ? 'subjects' : table
}

function localTable(table: string) {
  return db.table(table)
}

function toLocalActivityRow(table: ActivityTable, row: Record<string, any>) {
  if (table === 'progress' || table === 'assessments' || table === 'enrollments' || table === 'attendance') {
    const { user_id, synced_at, ...rest } = row
    return {
      ...rest,
      child_id: user_id,
      synced_at: synced_at ? Date.parse(synced_at) : Date.now(),
    }
  }
  if (table === 'sessions') {
    const { synced_at, ...rest } = row
    return {
      ...rest,
      synced_at: synced_at ? Date.parse(synced_at) : Date.now(),
    }
  }
  return row
}

async function ensureChildSynced(
  localChildId: string,
  volunteer: VolunteerProfile
): Promise<string | null> {
  const child = await db.child_profiles.get(localChildId)
  if (!child) return localChildId
  if (child.server_user_id && child.synced_at) return child.server_user_id
  if (!child.consent) {
    setLastSyncError('Guardian consent is required before syncing this child.')
    return null
  }
  if (!volunteer.site_id) {
    setLastSyncError('Volunteer profile is not assigned to a site.')
    return null
  }

  const serverUserId = child.server_user_id ?? child.id
  const { error } = await supabase!.from('users').upsert(
    {
      id: serverUserId,
      auth_user_id: null,
      name: child.name,
      role: 'learner',
      site_id: volunteer.site_id,
      created_by: volunteer.id,
      language: 'en',
      consent: true,
    },
    { onConflict: 'id' }
  )

  if (error) {
    setLastSyncError(error.message)
    return null
  }

  await db.child_profiles.update(child.id, {
    server_user_id: serverUserId,
    synced_at: Date.now(),
  })
  return serverUserId
}

function createDexieStore(volunteer: VolunteerProfile): SyncStore {
  return {
    getQueue: () => db.sync_queue.orderBy('client_ts').toArray() as any,
    deleteQueueItem: async id => {
      await db.sync_queue.delete(id)
      notifySyncStatus()
    },
    markSynced: async (table, id, syncedAt) => {
      await localTable(table).update(id, { synced_at: syncedAt })
    },
    getLocalRow: async (table, id) => {
      const row = await localTable(table).get(id)
      return row ?? null
    },
    getReferenceTable: table => localTable(table).toArray(),
    putReferenceTable: async (table, rows) => {
      await localTable(table).clear()
      if (rows.length) await localTable(table).bulkPut(rows)
    },
    getActivityTable: table => localTable(table).toArray(),
    putActivityRows: async (table, rows) => {
      if (!rows.length) return
      await localTable(table).bulkPut(rows.map(row => toLocalActivityRow(table, row)))
    },
    ensureChildSynced: (localChildId, _context) => ensureChildSynced(localChildId, volunteer),
  }
}

function createSupabaseRemote(): SyncRemote {
  return {
    async upsertActivity(table, row) {
      const { error } = await supabase!
        .from(remoteTableName(table))
        .upsert(
          {
            ...row,
            synced_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        )
      return { error: error?.message ?? null }
    },
    async fetchReference(table) {
      const { data, error } = await supabase!
        .from(remoteTableName(table))
        .select('*')
      return { rows: data ?? [], error: error?.message ?? null }
    },
    async fetchActivity(table) {
      const { data, error } = await supabase!
        .from(remoteTableName(table))
        .select('*')
      return { rows: data ?? [], error: error?.message ?? null }
    },
  }
}

export async function runFullSync(): Promise<void> {
  if (!navigator.onLine || isSyncing || !supabase) return
  isSyncing = true
  notifySyncStatus()

  try {
    const volunteer = await getCurrentVolunteerProfile()
    if (!volunteer?.site_id) {
      setLastSyncError('Volunteer sign in is required before sync.')
      return
    }

    const context: PushContext = {
      volunteerId: volunteer.id,
      siteId: volunteer.site_id,
    }
    const result = await syncOnce(
      createDexieStore(volunteer),
      createSupabaseRemote(),
      context
    )

    setLastSyncError(result.error)
  } finally {
    isSyncing = false
    notifySyncStatus()
  }
}

export const pushSync = runFullSync

export function initSync(): void {
  if (navigator.onLine) runFullSync()
  window.addEventListener('online', () => runFullSync())
  window.setInterval(() => runFullSync(), 30000)
}

export { ACTIVITY_TABLES, REFERENCE_TABLES }
