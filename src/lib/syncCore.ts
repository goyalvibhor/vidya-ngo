export type SyncTable =
  | 'child_profiles'
  | 'assessments'
  | 'enrollments'
  | 'progress'
  | 'sessions'
  | 'attendance'

export type ActivityTable = Exclude<SyncTable, 'child_profiles'>

export type ReferenceTable =
  | 'regions'
  | 'sites'
  | 'reference_subjects'
  | 'levels'
  | 'lessons'
  | 'content_assets'

export interface SyncQueueItem {
  id: string
  table: SyncTable
  row_id: string
  client_ts: number
}

export interface ClientTimedRow {
  id: string
  client_ts: number
  synced_at?: number | null
}

export interface SyncResult {
  pushed: number
  pulled: number
  stoppedOnError: boolean
  error: string | null
}

export interface PushContext {
  volunteerId: string
  siteId: string
}

export interface SyncStore {
  getQueue(): Promise<SyncQueueItem[]>
  deleteQueueItem(id: string): Promise<void>
  markSynced(table: ActivityTable | 'child_profiles', id: string, syncedAt: number): Promise<void>
  getLocalRow(table: SyncTable, id: string): Promise<Record<string, any> | null>
  getReferenceTable(table: ReferenceTable): Promise<Record<string, any>[]>
  putReferenceTable(table: ReferenceTable, rows: Record<string, any>[]): Promise<void>
  getActivityTable(table: ActivityTable): Promise<ClientTimedRow[]>
  putActivityRows(table: ActivityTable, rows: Record<string, any>[]): Promise<void>
  ensureChildSynced(localChildId: string, context: PushContext): Promise<string | null>
}

export interface SyncRemote {
  upsertActivity(table: ActivityTable, row: Record<string, any>): Promise<{ error?: string | null }>
  fetchReference(table: ReferenceTable): Promise<{ rows?: Record<string, any>[]; error?: string | null }>
  fetchActivity(table: ActivityTable): Promise<{ rows?: Record<string, any>[]; error?: string | null }>
}

export const ACTIVITY_TABLES: ActivityTable[] = [
  'assessments',
  'enrollments',
  'progress',
  'sessions',
  'attendance',
]

export const REFERENCE_TABLES: ReferenceTable[] = [
  'regions',
  'sites',
  'reference_subjects',
  'levels',
  'lessons',
  'content_assets',
]

export function shouldApplyRemoteActivity(
  local: { client_ts?: number } | null | undefined,
  remote: { client_ts?: number }
): boolean {
  return !local || (remote.client_ts ?? 0) > (local.client_ts ?? 0)
}

export async function pushOrderedQueue(
  store: SyncStore,
  remote: SyncRemote,
  context: PushContext,
  now: () => number = Date.now
): Promise<SyncResult> {
  let pushed = 0
  const queue = await store.getQueue()

  for (const item of queue) {
    if (item.table === 'child_profiles') {
      const serverUserId = await store.ensureChildSynced(item.row_id, context)
      if (!serverUserId) {
        return {
          pushed,
          pulled: 0,
          stoppedOnError: true,
          error: 'Child profile must sync before dependent activity.',
        }
      }
      await store.markSynced('child_profiles', item.row_id, now())
      await store.deleteQueueItem(item.id)
      pushed += 1
      continue
    }

    const localRow = await store.getLocalRow(item.table, item.row_id)
    if (!localRow) {
      await store.deleteQueueItem(item.id)
      continue
    }

    const remoteRow = await prepareActivityRow(item.table, localRow, store, context)
    if (!remoteRow) {
      return {
        pushed,
        pulled: 0,
        stoppedOnError: true,
        error: 'Child profile must sync before dependent activity.',
      }
    }

    const result = await remote.upsertActivity(item.table, remoteRow)
    if (result.error) {
      return { pushed, pulled: 0, stoppedOnError: true, error: result.error }
    }

    await store.markSynced(item.table, item.row_id, now())
    await store.deleteQueueItem(item.id)
    pushed += 1
  }

  return { pushed, pulled: 0, stoppedOnError: false, error: null }
}

export async function pullServerState(
  store: SyncStore,
  remote: SyncRemote
): Promise<SyncResult> {
  let pulled = 0

  for (const table of REFERENCE_TABLES) {
    const result = await remote.fetchReference(table)
    if (result.error) {
      return { pushed: 0, pulled, stoppedOnError: true, error: result.error }
    }
    await store.putReferenceTable(table, result.rows ?? [])
    pulled += result.rows?.length ?? 0
  }

  for (const table of ACTIVITY_TABLES) {
    const result = await remote.fetchActivity(table)
    if (result.error) {
      return { pushed: 0, pulled, stoppedOnError: true, error: result.error }
    }

    const localRows = await store.getActivityTable(table)
    const localById = new Map(localRows.map(row => [row.id, row]))
    const rowsToApply = (result.rows ?? []).filter(row =>
      shouldApplyRemoteActivity(localById.get(row.id), row)
    )
    await store.putActivityRows(table, rowsToApply)
    pulled += rowsToApply.length
  }

  return { pushed: 0, pulled, stoppedOnError: false, error: null }
}

export async function syncOnce(
  store: SyncStore,
  remote: SyncRemote,
  context: PushContext,
  now: () => number = Date.now
): Promise<SyncResult> {
  const push = await pushOrderedQueue(store, remote, context, now)
  if (push.stoppedOnError) return push

  const pull = await pullServerState(store, remote)
  return {
    pushed: push.pushed,
    pulled: pull.pulled,
    stoppedOnError: pull.stoppedOnError,
    error: pull.error,
  }
}

async function prepareActivityRow(
  table: ActivityTable,
  localRow: Record<string, any>,
  store: SyncStore,
  context: PushContext
): Promise<Record<string, any> | null> {
  if (table === 'progress' || table === 'assessments' || table === 'enrollments' || table === 'attendance') {
    const localChildId = localRow.child_id ?? localRow.user_id
    const serverUserId = await store.ensureChildSynced(localChildId, context)
    if (!serverUserId) return null
    const { child_id, synced_at, ...rest } = localRow
    return { ...rest, user_id: serverUserId }
  }

  if (table === 'sessions') {
    const { synced_at, ...rest } = localRow
    return { ...rest, run_by: context.volunteerId, site_id: context.siteId }
  }

  return localRow
}
