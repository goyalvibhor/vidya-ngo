/**
 * sessionCache.ts — Track 2 graceful-on-blip layer, part 1 of 2.
 *
 * Session-scoped cache (sessionStorage) for:
 *   1. Topic content (topic + concepts + items) so a mid-session connection blip
 *      doesn't interrupt the child.  Scope: current browser tab / PWA session.
 *   2. Loop position (conceptIdx, phase, itemIdx, local attempt history) so the
 *      child resumes exactly where they left off when they reopen the app.
 *
 * Keys:
 *   vidya_num_content_{topicId}_{language}   — CachedTopicContent
 *   vidya_num_pos_{topicId}_{userId}          — SessionPosition
 *
 * All storage-touching helpers accept an optional `storage` parameter so the
 * pure serialisation logic can be unit-tested in Node.js with a mock store.
 * The pure functions (serializeContent, deserializeContent) are exported for tests.
 */

import type {
  NumeracyConcept,
  NumeracyItem,
  NumeracyTopic,
  TopicContent,
} from '../types'

// ── Serialisable form of TopicContent (Map → entries array) ──────────────────

export interface CachedTopicContent {
  topic: NumeracyTopic
  concepts: NumeracyConcept[]
  /** Map<conceptId, items[]> serialised as an array of [key, value] pairs */
  itemsByConceptEntries: [string, NumeracyItem[]][]
  checktestItems: NumeracyItem[]
}

export function serializeContent(data: TopicContent): CachedTopicContent {
  return {
    topic: data.topic,
    concepts: data.concepts,
    itemsByConceptEntries: [...data.itemsByConcept.entries()],
    checktestItems: data.checktestItems,
  }
}

export function deserializeContent(raw: CachedTopicContent): TopicContent {
  return {
    topic: raw.topic,
    concepts: raw.concepts,
    itemsByConcept: new Map(raw.itemsByConceptEntries),
    checktestItems: raw.checktestItems,
  }
}

// ── Session position (what the loop saves + restores) ────────────────────────

export interface SessionPosition {
  topicId: string
  userId: string
  conceptIdx: number
  phase: string
  itemIdx: number
  /** Attempt history for the current concept's independent items */
  conceptAttempts: { item_id: string; correct: boolean }[]
  /** Attempt history for the current check-test run */
  ctAttempts: { item_id: string; correct: boolean }[]
  savedAt: number  // Date.now() — for debugging / staleness checks
}

// ── Storage key helpers ───────────────────────────────────────────────────────

function contentKey(topicId: string, language: string) {
  return `vidya_num_content_${topicId}_${language}`
}

function positionKey(topicId: string, userId: string) {
  return `vidya_num_pos_${topicId}_${userId}`
}

function safeStorage(): Storage | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null
  } catch {
    return null
  }
}

// ── Content cache ─────────────────────────────────────────────────────────────

export function getCachedContent(
  topicId: string,
  language: string,
  storage: Pick<Storage, 'getItem'> = safeStorage() ?? { getItem: () => null },
): TopicContent | null {
  try {
    const raw = storage.getItem(contentKey(topicId, language))
    if (!raw) return null
    return deserializeContent(JSON.parse(raw) as CachedTopicContent)
  } catch {
    return null
  }
}

export function setCachedContent(
  topicId: string,
  language: string,
  data: TopicContent,
  storage: Pick<Storage, 'setItem'> = safeStorage() ?? { setItem: () => undefined },
): void {
  try {
    storage.setItem(contentKey(topicId, language), JSON.stringify(serializeContent(data)))
  } catch {
    // sessionStorage quota exceeded — not a fatal error; cache is best-effort
  }
}

// ── Session position ──────────────────────────────────────────────────────────

export function getSessionPosition(
  topicId: string,
  userId: string,
  storage: Pick<Storage, 'getItem'> = safeStorage() ?? { getItem: () => null },
): SessionPosition | null {
  try {
    const raw = storage.getItem(positionKey(topicId, userId))
    return raw ? (JSON.parse(raw) as SessionPosition) : null
  } catch {
    return null
  }
}

export function saveSessionPosition(
  pos: SessionPosition,
  storage: Pick<Storage, 'setItem'> = safeStorage() ?? { setItem: () => undefined },
): void {
  try {
    storage.setItem(positionKey(pos.topicId, pos.userId), JSON.stringify(pos))
  } catch {
    // best-effort
  }
}

export function clearSessionPosition(
  topicId: string,
  userId: string,
  storage: Pick<Storage, 'removeItem'> = safeStorage() ?? { removeItem: () => undefined },
): void {
  try {
    storage.removeItem(positionKey(topicId, userId))
  } catch {}
}
