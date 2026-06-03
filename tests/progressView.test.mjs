import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { computeMovement, getWeeklyLessonCount, buildHeadlineKey } = require('../.tmp-tests/lib/progressView.js')

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const levels = [
  { id: 'l1', subject_id: 's1', name: 'Beginner',  rank: 1 },
  { id: 'l2', subject_id: 's1', name: 'Letter',    rank: 2 },
  { id: 'l3', subject_id: 's1', name: 'Word',      rank: 3 },
  { id: 'l4', subject_id: 's1', name: 'Paragraph', rank: 4 },
  { id: 'l5', subject_id: 's1', name: 'Story',     rank: 5 },
]

function levelById() {
  return new Map(levels.map(l => [l.id, l]))
}

function makeAssessment(levelId, takenAt) {
  return { id: crypto.randomUUID(), child_id: 'c1', level_id: levelId,
           kind: 'periodic', taken_at: takenAt, client_ts: Date.now(), synced_at: null }
}

// ---------------------------------------------------------------------------
// computeMovement
// ---------------------------------------------------------------------------

test('up: child moved from Letter to Word', () => {
  const assessments = [
    makeAssessment('l3', '2026-05-20'), // latest
    makeAssessment('l2', '2026-05-01'), // previous
  ]
  assert.equal(computeMovement(assessments, levelById()), 'up')
})

test('same: child stayed at Word level', () => {
  const assessments = [
    makeAssessment('l3', '2026-05-20'),
    makeAssessment('l3', '2026-05-01'),
  ]
  assert.equal(computeMovement(assessments, levelById()), 'same')
})

test('down: child moved from Word to Letter', () => {
  const assessments = [
    makeAssessment('l2', '2026-05-20'),
    makeAssessment('l3', '2026-05-01'),
  ]
  assert.equal(computeMovement(assessments, levelById()), 'down')
})

test('first: only one assessment — no prior to compare', () => {
  const assessments = [makeAssessment('l3', '2026-05-20')]
  assert.equal(computeMovement(assessments, levelById()), 'first')
})

test('first: empty assessments array', () => {
  assert.equal(computeMovement([], levelById()), 'first')
})

// ---------------------------------------------------------------------------
// getWeeklyLessonCount
// ---------------------------------------------------------------------------

test('counts only completed lessons within 7 days', () => {
  const now = Date.now()
  const rows = [
    { status: 'completed', client_ts: now - 1000 },                    // in window ✓
    { status: 'completed', client_ts: now - 3 * 24 * 60 * 60 * 1000 }, // in window ✓
    { status: 'completed', client_ts: now - 8 * 24 * 60 * 60 * 1000 }, // outside  ✗
    { status: 'in_progress', client_ts: now - 1000 },                  // wrong status ✗
  ]
  assert.equal(getWeeklyLessonCount(rows), 2)
})

test('returns 0 when no lessons this week', () => {
  const rows = [{ status: 'completed', client_ts: Date.now() - 9 * 24 * 60 * 60 * 1000 }]
  assert.equal(getWeeklyLessonCount(rows), 0)
})

// ---------------------------------------------------------------------------
// buildHeadlineKey
// ---------------------------------------------------------------------------

test('buildHeadlineKey returns correct key for up', () => {
  const { key, params } = buildHeadlineKey('up', 'Letter', 'Word')
  assert.equal(key, 'volunteer.progress.moved_up')
  assert.equal(params.from, 'Letter')
  assert.equal(params.to, 'Word')
})

test('buildHeadlineKey returns correct key for same', () => {
  const { key, params } = buildHeadlineKey('same', 'Word', 'Word')
  assert.equal(key, 'volunteer.progress.same')
  assert.equal(params.level, 'Word')
})

test('buildHeadlineKey returns correct key for down', () => {
  const { key } = buildHeadlineKey('down', 'Word', 'Letter')
  assert.equal(key, 'volunteer.progress.moved_down')
})

test('buildHeadlineKey returns correct key for first', () => {
  const { key, params } = buildHeadlineKey('first', undefined, 'Beginner')
  assert.equal(key, 'volunteer.progress.first')
  assert.equal(params.level, 'Beginner')
})
