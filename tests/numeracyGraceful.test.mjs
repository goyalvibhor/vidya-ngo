/**
 * Tests for Track 2 graceful-on-blip layer.
 *
 * Covers:
 *   sessionCache — serialize/deserialize roundtrip; getCachedContent / getSessionPosition
 *                  with a mock storage (cold-start = null when empty)
 *   answerQueue  — enqueue, pending count, markAttemptsFlushed (idempotency),
 *                  pendingAttempts, buildQueueEntry
 *
 * These are all pure-function or mock-storage tests; no browser APIs, no React.
 */

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  serializeContent,
  deserializeContent,
  getCachedContent,
  setCachedContent,
  getSessionPosition,
  saveSessionPosition,
  clearSessionPosition,
} = require('../.tmp-tests/features/track2/lib/sessionCache.js')

const {
  buildQueueEntry,
  pendingAttempts,
  markAttemptsFlushed,
  enqueueAttempt,
  getPendingCount,
  clearFlushedAttempts,
} = require('../.tmp-tests/features/track2/lib/answerQueue.js')

// ── Mock sessionStorage ───────────────────────────────────────────────────────

function makeMockStorage() {
  const store = new Map()
  return {
    getItem:    (k) => store.get(k) ?? null,
    setItem:    (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
    clear:      () => store.clear(),
    get size()  { return store.size },
  }
}

// ── sessionCache: serialize / deserialize ─────────────────────────────────────

const SAMPLE_TOPIC = {
  id: '00000000-0000-0000-0010-000000000004',
  name: 'Addition (without carrying)',
  rank: 4,
  grade_equivalent: 1,
  outcome_ref: 'NIPUN Bharat (2021), Grade 1',
}

const SAMPLE_CONCEPTS = [
  { id: 'c1', topic_id: 'tp1', name: 'Adding ones', rank: 1 },
  { id: 'c2', topic_id: 'tp1', name: 'Adding two-digit', rank: 2 },
]

const SAMPLE_ITEMS_C1 = [
  { id: 'i1', concept_id: 'c1', type: 'numeric', role: 'worked_example',
    prompt: 'Watch: 3+5', answer: { steps: [] }, language: 'en', audio_url: null },
  { id: 'i2', concept_id: 'c1', type: 'numeric', role: 'guided',
    prompt: 'What is 4+3?', answer: { value: 7 }, language: 'en', audio_url: null },
]

const SAMPLE_CHECKTEST_ITEMS = [
  { id: 'ct1', concept_id: 'c3', type: 'numeric', role: 'checktest',
    prompt: 'What is 5+3?', answer: { value: 8 }, language: 'en', audio_url: null },
]

const SAMPLE_CONTENT = {
  topic: SAMPLE_TOPIC,
  concepts: SAMPLE_CONCEPTS,
  itemsByConcept: new Map([['c1', SAMPLE_ITEMS_C1]]),
  checktestItems: SAMPLE_CHECKTEST_ITEMS,
}

test('serializeContent → deserializeContent roundtrip preserves all fields', () => {
  const serialised   = serializeContent(SAMPLE_CONTENT)
  const deserialised = deserializeContent(serialised)

  assert.deepEqual(deserialised.topic, SAMPLE_CONTENT.topic)
  assert.deepEqual(deserialised.concepts, SAMPLE_CONTENT.concepts)
  assert.deepEqual(deserialised.checktestItems, SAMPLE_CONTENT.checktestItems)

  // Map is restored correctly
  assert.ok(deserialised.itemsByConcept instanceof Map)
  assert.deepEqual(deserialised.itemsByConcept.get('c1'), SAMPLE_ITEMS_C1)
})

test('serializeContent converts Map to entries array (JSON-serialisable)', () => {
  const s = serializeContent(SAMPLE_CONTENT)
  assert.ok(Array.isArray(s.itemsByConceptEntries))
  // Can round-trip through JSON.stringify/parse (required for sessionStorage)
  const json   = JSON.stringify(s)
  const parsed = JSON.parse(json)
  assert.deepEqual(parsed.itemsByConceptEntries, [['c1', SAMPLE_ITEMS_C1]])
})

test('deserializeContent: empty entries array → empty Map', () => {
  const raw = {
    topic: SAMPLE_TOPIC,
    concepts: [],
    itemsByConceptEntries: [],
    checktestItems: [],
  }
  const d = deserializeContent(raw)
  assert.equal(d.itemsByConcept.size, 0)
})

// ── sessionCache: getCachedContent with mock storage ─────────────────────────

test('getCachedContent: returns null on cold start (empty storage)', () => {
  const store = makeMockStorage()
  const result = getCachedContent('topic-x', 'en', store)
  assert.equal(result, null)
})

test('setCachedContent + getCachedContent: roundtrip via mock storage', () => {
  const store = makeMockStorage()
  setCachedContent('tp4', 'en', SAMPLE_CONTENT, store)
  const loaded = getCachedContent('tp4', 'en', store)

  assert.ok(loaded !== null)
  assert.equal(loaded.topic.id, SAMPLE_TOPIC.id)
  assert.equal(loaded.itemsByConcept.size, 1)
  assert.deepEqual(loaded.checktestItems, SAMPLE_CHECKTEST_ITEMS)
})

test('getCachedContent: language is part of the key (hi ≠ en)', () => {
  const store = makeMockStorage()
  setCachedContent('tp4', 'en', SAMPLE_CONTENT, store)
  assert.equal(getCachedContent('tp4', 'hi', store), null)
  assert.ok(getCachedContent('tp4', 'en', store) !== null)
})

// ── sessionCache: getSessionPosition with mock storage ───────────────────────

const SAMPLE_POSITION = {
  topicId: 'tp4',
  userId:  'user-1',
  conceptIdx: 1,
  phase: 'independent',
  itemIdx: 2,
  conceptAttempts: [{ item_id: 'i1', correct: true }],
  ctAttempts: [],
  savedAt: 1700000000000,
}

test('getSessionPosition: returns null when nothing saved (cold start)', () => {
  const store = makeMockStorage()
  assert.equal(getSessionPosition('tp4', 'user-1', store), null)
})

test('saveSessionPosition + getSessionPosition: roundtrip preserves all fields', () => {
  const store = makeMockStorage()
  saveSessionPosition(SAMPLE_POSITION, store)
  const loaded = getSessionPosition('tp4', 'user-1', store)

  assert.ok(loaded !== null)
  assert.equal(loaded.conceptIdx, 1)
  assert.equal(loaded.phase, 'independent')
  assert.equal(loaded.itemIdx, 2)
  assert.deepEqual(loaded.conceptAttempts, [{ item_id: 'i1', correct: true }])
  assert.equal(loaded.savedAt, 1700000000000)
})

test('clearSessionPosition removes saved position', () => {
  const store = makeMockStorage()
  saveSessionPosition(SAMPLE_POSITION, store)
  assert.ok(getSessionPosition('tp4', 'user-1', store) !== null)

  clearSessionPosition('tp4', 'user-1', store)
  assert.equal(getSessionPosition('tp4', 'user-1', store), null)
})

test('session positions for different users are independent', () => {
  const store = makeMockStorage()
  saveSessionPosition({ ...SAMPLE_POSITION, userId: 'user-A', conceptIdx: 0 }, store)
  saveSessionPosition({ ...SAMPLE_POSITION, userId: 'user-B', conceptIdx: 3 }, store)

  assert.equal(getSessionPosition('tp4', 'user-A', store).conceptIdx, 0)
  assert.equal(getSessionPosition('tp4', 'user-B', store).conceptIdx, 3)
})

// ── answerQueue: pure helpers ─────────────────────────────────────────────────

test('buildQueueEntry: sets flushed=false', () => {
  const entry = buildQueueEntry({
    id: 'uuid-1', user_id: 'u1', item_id: 'i1',
    given: { value: 7 }, correct: true, client_ts: 1000,
  })
  assert.equal(entry.flushed, false)
  assert.equal(entry.id, 'uuid-1')
})

test('pendingAttempts: filters out already-flushed entries', () => {
  const queue = [
    { id: 'a', flushed: false, user_id: 'u', item_id: 'i1', given: {}, correct: true, client_ts: 1 },
    { id: 'b', flushed: true,  user_id: 'u', item_id: 'i2', given: {}, correct: false, client_ts: 2 },
    { id: 'c', flushed: false, user_id: 'u', item_id: 'i3', given: {}, correct: true, client_ts: 3 },
  ]
  const pending = pendingAttempts(queue)
  assert.equal(pending.length, 2)
  assert.deepEqual(pending.map(p => p.id), ['a', 'c'])
})

test('markAttemptsFlushed: marks only the specified IDs', () => {
  const queue = [
    { id: 'a', flushed: false, user_id: 'u', item_id: 'i1', given: {}, correct: true, client_ts: 1 },
    { id: 'b', flushed: false, user_id: 'u', item_id: 'i2', given: {}, correct: true, client_ts: 2 },
    { id: 'c', flushed: false, user_id: 'u', item_id: 'i3', given: {}, correct: true, client_ts: 3 },
  ]
  const updated = markAttemptsFlushed(queue, new Set(['a', 'c']))
  assert.equal(updated[0].flushed, true)   // a → flushed
  assert.equal(updated[1].flushed, false)  // b → unchanged
  assert.equal(updated[2].flushed, true)   // c → flushed
})

test('markAttemptsFlushed: empty id set leaves queue unchanged', () => {
  const queue = [
    { id: 'a', flushed: false, user_id: 'u', item_id: 'i', given: {}, correct: true, client_ts: 1 },
  ]
  const updated = markAttemptsFlushed(queue, new Set())
  assert.equal(updated[0].flushed, false)
})

test('markAttemptsFlushed: already-flushed entries remain flushed', () => {
  const queue = [
    { id: 'a', flushed: true, user_id: 'u', item_id: 'i', given: {}, correct: true, client_ts: 1 },
  ]
  const updated = markAttemptsFlushed(queue, new Set(['a']))
  assert.equal(updated[0].flushed, true)
})

test('markAttemptsFlushed: returns a new array (does not mutate)', () => {
  const queue = [
    { id: 'a', flushed: false, user_id: 'u', item_id: 'i', given: {}, correct: true, client_ts: 1 },
  ]
  const updated = markAttemptsFlushed(queue, new Set(['a']))
  assert.notEqual(updated, queue)
  assert.equal(queue[0].flushed, false)  // original unchanged
})

// ── answerQueue: enqueue / getPendingCount via mock storage ──────────────────

test('enqueueAttempt adds to queue; getPendingCount returns 1', () => {
  const store = makeMockStorage()
  enqueueAttempt(
    { id: 'uuid-x', user_id: 'u1', item_id: 'it1', given: { value: 9 }, correct: true, client_ts: 100 },
    store,
  )
  assert.equal(getPendingCount(store), 1)
})

test('multiple enqueues accumulate; getPendingCount reflects all pending', () => {
  const store = makeMockStorage()
  enqueueAttempt({ id: 'u1', user_id: 'u', item_id: 'i1', given: {}, correct: true,  client_ts: 1 }, store)
  enqueueAttempt({ id: 'u2', user_id: 'u', item_id: 'i2', given: {}, correct: false, client_ts: 2 }, store)
  enqueueAttempt({ id: 'u3', user_id: 'u', item_id: 'i3', given: {}, correct: true,  client_ts: 3 }, store)
  assert.equal(getPendingCount(store), 3)
})

test('getPendingCount: returns 0 on empty storage (cold start)', () => {
  const store = makeMockStorage()
  assert.equal(getPendingCount(store), 0)
})

test('clearFlushedAttempts removes flushed entries, keeps pending', () => {
  const store = makeMockStorage()
  enqueueAttempt({ id: 'p1', user_id: 'u', item_id: 'i1', given: {}, correct: true, client_ts: 1 }, store)
  enqueueAttempt({ id: 'p2', user_id: 'u', item_id: 'i2', given: {}, correct: true, client_ts: 2 }, store)

  // Manually mark p1 as flushed by reading + writing back
  const raw = JSON.parse(store.getItem('vidya_num_answer_queue'))
  raw[0].flushed = true
  store.setItem('vidya_num_answer_queue', JSON.stringify(raw))

  clearFlushedAttempts(store)
  assert.equal(getPendingCount(store), 1)  // only p2 remains
})

// ── Idempotency scenario ──────────────────────────────────────────────────────

test('idempotency: markAttemptsFlushed on already-flushed queue is a no-op', () => {
  // Simulates a retried flush where all items were already flushed on the first try
  const queue = [
    { id: 'a', flushed: true, user_id: 'u', item_id: 'i1', given: {}, correct: true, client_ts: 1 },
    { id: 'b', flushed: true, user_id: 'u', item_id: 'i2', given: {}, correct: true, client_ts: 2 },
  ]
  const updated = markAttemptsFlushed(queue, new Set(['a', 'b']))
  assert.equal(updated.every(e => e.flushed), true)
  assert.equal(pendingAttempts(updated).length, 0)
})

test('idempotency: pendingAttempts after flush returns empty list', () => {
  const queue = [
    { id: 'a', flushed: false, user_id: 'u', item_id: 'i1', given: {}, correct: true, client_ts: 1 },
    { id: 'b', flushed: false, user_id: 'u', item_id: 'i2', given: {}, correct: true, client_ts: 2 },
  ]
  const afterFlush = markAttemptsFlushed(queue, new Set(['a', 'b']))
  assert.equal(pendingAttempts(afterFlush).length, 0)
})
