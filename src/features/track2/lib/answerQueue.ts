/**
 * answerQueue.ts — Track 2 graceful-on-blip layer, part 2 of 2.
 *
 * Accumulates the child's answers in localStorage so answers survive both
 * mid-session connection blips and full app close/reopen.
 *
 * Write path:  child answers → enqueueAttempt() adds to local queue
 *                            → UI updates immediately
 *                            → flushQueue() sends to Supabase when online
 *
 * Idempotency: each entry carries a CLIENT-generated UUID that becomes the
 *   Supabase primary key.  Flush uses upsert with ignoreDuplicates=true so
 *   a retried flush never double-records an attempt.
 *
 * Pure helpers (buildQueueEntry, markAttemptsFlushed, pendingAttempts) are
 * exported so they can be unit-tested in Node.js without touching storage.
 */

/**
 * Minimal interface the flush function needs from the Supabase client.
 * Using PromiseLike (not Promise) because Supabase's PostgrestFilterBuilder
 * is thenable but does not implement the full Promise interface.
 */
export interface SupabaseFlusher {
  from(table: string): {
    upsert(
      rows: unknown[],
      opts: { onConflict: string; ignoreDuplicates: boolean },
    ): PromiseLike<{ error: unknown }>
  }
}

export interface QueuedAttempt {
  id: string        // CLIENT-generated UUID — idempotency key
  user_id: string
  item_id: string
  given: unknown    // GivenResponse — stored as-is for the DB column
  correct: boolean
  client_ts: number
  flushed: boolean  // true once successfully written to Supabase
}

const QUEUE_KEY = 'vidya_num_answer_queue'

// ── Pure helpers (testable in Node.js) ────────────────────────────────────────

/** Build a new queue entry with flushed=false. */
export function buildQueueEntry(
  attempt: Omit<QueuedAttempt, 'flushed'>,
): QueuedAttempt {
  return { ...attempt, flushed: false }
}

/** Return only the entries that have not yet been flushed. */
export function pendingAttempts(queue: QueuedAttempt[]): QueuedAttempt[] {
  return queue.filter(a => !a.flushed)
}

/**
 * Return a new queue array with the specified IDs marked as flushed.
 * Entries not in `ids` are returned unchanged.
 */
export function markAttemptsFlushed(
  queue: QueuedAttempt[],
  ids: Set<string>,
): QueuedAttempt[] {
  return queue.map(a => (ids.has(a.id) ? { ...a, flushed: true } : a))
}

// ── Storage helpers ───────────────────────────────────────────────────────────

type ReadableStorage  = Pick<Storage, 'getItem'>
type WritableStorage  = Pick<Storage, 'setItem'>
type DeletableStorage = Pick<Storage, 'removeItem'>
type FullStorage = ReadableStorage & WritableStorage & DeletableStorage

function safeStorage(): FullStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

function readQueue(storage: ReadableStorage): QueuedAttempt[] {
  try {
    const raw = storage.getItem(QUEUE_KEY)
    return raw ? (JSON.parse(raw) as QueuedAttempt[]) : []
  } catch {
    return []
  }
}

function writeQueue(queue: QueuedAttempt[], storage: WritableStorage): void {
  try {
    storage.setItem(QUEUE_KEY, JSON.stringify(queue))
  } catch {
    // localStorage quota exceeded — best-effort; items already in memory
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Add one attempt to the local queue.
 * The id must be a CLIENT-generated UUID (use crypto.randomUUID() at the call site).
 */
export function enqueueAttempt(
  attempt: Omit<QueuedAttempt, 'flushed'>,
  storage: ReadableStorage & WritableStorage = safeStorage() ?? {
    getItem: () => null,
    setItem: () => undefined,
  },
): void {
  const queue = readQueue(storage)
  queue.push(buildQueueEntry(attempt))
  writeQueue(queue, storage)
}

/** How many attempts are waiting to be flushed. */
export function getPendingCount(
  storage: ReadableStorage = safeStorage() ?? { getItem: () => null },
): number {
  return pendingAttempts(readQueue(storage)).length
}

/**
 * Flush all pending attempts to Supabase in one batch upsert.
 * ignoreDuplicates=true → ON CONFLICT (id) DO NOTHING.
 * Safe to call multiple times; already-flushed entries are skipped.
 *
 * @param client  The Supabase client (or null when offline / not configured).
 *                Passed by the caller so this module stays free of Vite globals.
 * @returns { flushed, failed } counts.
 */
export async function flushQueue(
  client: SupabaseFlusher | null,
  storage: ReadableStorage & WritableStorage = safeStorage() ?? {
    getItem: () => null,
    setItem: () => undefined,
  },
): Promise<{ flushed: number; failed: number }> {
  if (!client) return { flushed: 0, failed: 0 }

  const queue   = readQueue(storage)
  const pending = pendingAttempts(queue)
  if (pending.length === 0) return { flushed: 0, failed: 0 }

  // Strip the `flushed` flag before sending to Supabase
  const rows = pending.map(({ flushed: _, ...row }) => row)

  try {
    const { error } = await client
      .from('numeracy_attempts')
      .upsert(rows, { onConflict: 'id', ignoreDuplicates: true })

    if (error) throw error

    const flushedIds = new Set(pending.map(a => a.id))
    writeQueue(markAttemptsFlushed(queue, flushedIds), storage)
    return { flushed: pending.length, failed: 0 }
  } catch {
    // Network error or Supabase offline — queue persists for the next flush
    return { flushed: 0, failed: pending.length }
  }
}

/**
 * Remove already-flushed entries from the queue to keep sessionStorage lean.
 * Call after a successful flush or on topic completion.
 */
export function clearFlushedAttempts(
  storage: ReadableStorage & WritableStorage = safeStorage() ?? {
    getItem: () => null,
    setItem: () => undefined,
  },
): void {
  const queue = readQueue(storage).filter(a => !a.flushed)
  writeQueue(queue, storage)
}
