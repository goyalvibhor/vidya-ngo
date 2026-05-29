import { db } from './db'
import { supabase } from './supabaseClient'

let isSyncing = false

export async function pushSync(): Promise<void> {
  if (!navigator.onLine || isSyncing || !supabase) return
  isSyncing = true
  try {
    const queue = await db.sync_queue.orderBy('client_ts').toArray()
    for (const item of queue) {
      if (item.table === 'progress') {
        const row = await db.progress.get(item.row_id)
        if (!row) {
          // Row deleted locally; remove stale queue entry
          await db.sync_queue.delete(item.id)
          continue
        }
        const { error } = await supabase.from('progress').upsert(
          {
            id: row.id,
            user_id: row.child_id,
            lesson_id: row.lesson_id,
            status: row.status,
            score: row.score ?? null,
            client_ts: row.client_ts,
          },
          { onConflict: 'id' }
        )
        if (!error) {
          await db.progress.update(row.id, { synced_at: Date.now() })
          await db.sync_queue.delete(item.id)
        }
      }
    }
  } finally {
    isSyncing = false
  }
}

export function initSync(): void {
  if (navigator.onLine) pushSync()
  window.addEventListener('online', () => pushSync())
}
