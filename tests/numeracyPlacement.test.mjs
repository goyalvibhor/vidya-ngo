/**
 * Unit tests for Track 2 entry placement algorithm.
 *
 * All tests operate on pure functions from placement.ts — no Supabase,
 * no browser APIs, no React.
 */

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  isTopicPassed,
  shouldStopEarly,
  computeDemonstratedLevel,
  gapMessageKey,
  placementGap,
  PLACEMENT_ITEMS_PER_TOPIC,
  PLACEMENT_PASS_THRESHOLD,
  PLACEMENT_MAX_CONSECUTIVE_FAIL,
} = require('../.tmp-tests/features/track2/lib/placement.js')

// ── Constants ─────────────────────────────────────────────────────────────────

test('PLACEMENT_ITEMS_PER_TOPIC is 2', () => {
  assert.equal(PLACEMENT_ITEMS_PER_TOPIC, 2)
})

test('PLACEMENT_PASS_THRESHOLD is 1', () => {
  assert.equal(PLACEMENT_PASS_THRESHOLD, 1)
})

test('PLACEMENT_MAX_CONSECUTIVE_FAIL is 2', () => {
  assert.equal(PLACEMENT_MAX_CONSECUTIVE_FAIL, 2)
})

// ── isTopicPassed ─────────────────────────────────────────────────────────────

test('isTopicPassed: 1 of 2 correct (default threshold 1) → passed', () => {
  assert.equal(isTopicPassed(1, 2), true)
})

test('isTopicPassed: 2 of 2 correct → passed', () => {
  assert.equal(isTopicPassed(2, 2), true)
})

test('isTopicPassed: 0 of 2 correct → not passed', () => {
  assert.equal(isTopicPassed(0, 2), false)
})

test('isTopicPassed: 0 items (total=0) → not passed (guarded)', () => {
  assert.equal(isTopicPassed(0, 0), false)
})

test('isTopicPassed: custom threshold 2 — 1 correct → not passed', () => {
  assert.equal(isTopicPassed(1, 2, 2), false)
})

test('isTopicPassed: custom threshold 2 — 2 correct → passed', () => {
  assert.equal(isTopicPassed(2, 2, 2), true)
})

// ── shouldStopEarly ───────────────────────────────────────────────────────────

function makeResult(passed, rank = 0, grade = 1) {
  return { topicId: `t${rank}`, topicRank: rank, gradeEquivalent: grade, passed }
}

test('shouldStopEarly: empty results → false', () => {
  assert.equal(shouldStopEarly([]), false)
})

test('shouldStopEarly: one failed → false (need 2 consecutive)', () => {
  assert.equal(shouldStopEarly([makeResult(false)]), false)
})

test('shouldStopEarly: one passed → false', () => {
  assert.equal(shouldStopEarly([makeResult(true)]), false)
})

test('shouldStopEarly: two consecutive failures → true', () => {
  assert.equal(shouldStopEarly([makeResult(false), makeResult(false)]), true)
})

test('shouldStopEarly: pass then two failures → true', () => {
  const r = [makeResult(true), makeResult(false), makeResult(false)]
  assert.equal(shouldStopEarly(r), true)
})

test('shouldStopEarly: fail then pass then fail → false (not consecutive)', () => {
  const r = [makeResult(false), makeResult(true), makeResult(false)]
  assert.equal(shouldStopEarly(r), false)
})

test('shouldStopEarly: all passed → false', () => {
  const r = [makeResult(true), makeResult(true), makeResult(true)]
  assert.equal(shouldStopEarly(r), false)
})

test('shouldStopEarly: custom maxConsecutiveFail=3 — 2 fails → false', () => {
  const r = [makeResult(false), makeResult(false)]
  assert.equal(shouldStopEarly(r, 3), false)
})

test('shouldStopEarly: custom maxConsecutiveFail=3 — 3 consecutive fails → true', () => {
  const r = [makeResult(false), makeResult(false), makeResult(false)]
  assert.equal(shouldStopEarly(r, 3), true)
})

// ── computeDemonstratedLevel ──────────────────────────────────────────────────

const FALLBACK_ID    = 'topic-rank-1'
const FALLBACK_GRADE = 1

test('computeDemonstratedLevel: no passes → fallback', () => {
  const r = [
    makeResult(false, 1, 1),
    makeResult(false, 2, 1),
  ]
  const level = computeDemonstratedLevel(r, FALLBACK_ID, FALLBACK_GRADE)
  assert.equal(level.topicId, FALLBACK_ID)
  assert.equal(level.gradeEquivalent, FALLBACK_GRADE)
})

test('computeDemonstratedLevel: empty results → fallback', () => {
  const level = computeDemonstratedLevel([], FALLBACK_ID, FALLBACK_GRADE)
  assert.equal(level.topicId, FALLBACK_ID)
})

test('computeDemonstratedLevel: one pass → returns that topic', () => {
  const r = [{ topicId: 'tp4', topicRank: 4, gradeEquivalent: 1, passed: true }]
  const level = computeDemonstratedLevel(r, FALLBACK_ID, FALLBACK_GRADE)
  assert.equal(level.topicId, 'tp4')
  assert.equal(level.gradeEquivalent, 1)
})

test('computeDemonstratedLevel: multiple passes → highest rank wins', () => {
  const r = [
    { topicId: 'tp4', topicRank: 4, gradeEquivalent: 1, passed: true },
    { topicId: 'tp9', topicRank: 9, gradeEquivalent: 3, passed: true },
    { topicId: 'tp6', topicRank: 6, gradeEquivalent: 2, passed: true },
  ]
  const level = computeDemonstratedLevel(r, FALLBACK_ID, FALLBACK_GRADE)
  assert.equal(level.topicId, 'tp9')
  assert.equal(level.gradeEquivalent, 3)
})

test('computeDemonstratedLevel: passes and failures mixed → highest passed', () => {
  const r = [
    { topicId: 'tp1', topicRank: 1, gradeEquivalent: 1, passed: true },
    { topicId: 'tp4', topicRank: 4, gradeEquivalent: 1, passed: true },
    { topicId: 'tp9', topicRank: 9, gradeEquivalent: 3, passed: false },
    { topicId: 'tp10', topicRank: 10, gradeEquivalent: 3, passed: false },
  ]
  const level = computeDemonstratedLevel(r, FALLBACK_ID, FALLBACK_GRADE)
  assert.equal(level.topicId, 'tp4')
  assert.equal(level.gradeEquivalent, 1)
})

// ── gapMessageKey ─────────────────────────────────────────────────────────────

test('gapMessageKey: gap 0 → at_grade key', () => {
  assert.equal(gapMessageKey(0), 'track2.placement.gap.at_grade')
})

test('gapMessageKey: gap 1 → gap_1 key', () => {
  assert.equal(gapMessageKey(1), 'track2.placement.gap.gap_1')
})

test('gapMessageKey: gap 2 → gap_2_plus key', () => {
  assert.equal(gapMessageKey(2), 'track2.placement.gap.gap_2_plus')
})

test('gapMessageKey: gap 4 → gap_2_plus key', () => {
  assert.equal(gapMessageKey(4), 'track2.placement.gap.gap_2_plus')
})

test('gapMessageKey: negative gap (above grade level) → at_grade key', () => {
  // placementGap clamps to 0, so gap should never be negative in practice
  // but the key function should handle it gracefully
  assert.equal(gapMessageKey(-1), 'track2.placement.gap.at_grade')
})

// ── placementGap ──────────────────────────────────────────────────────────────

test('placementGap: class 3 demonstrated grade 1 → gap 2', () => {
  assert.equal(placementGap(3, 1), 2)
})

test('placementGap: at grade level → gap 0', () => {
  assert.equal(placementGap(3, 3), 0)
})

test('placementGap: above grade level → clamped to 0', () => {
  assert.equal(placementGap(2, 4), 0)
})

test('placementGap: class 5 demonstrated grade 0 (pre-baseline) → gap 5', () => {
  assert.equal(placementGap(5, 0), 5)
})

// ── Scenario: realistic placement run ────────────────────────────────────────

test('scenario: child passes Grade 1 topics, fails Grade 3 — stops early at Grade 3', () => {
  // Child passes topics 1, 4 (rank 1, 4 — grade 1), fails topics 9, 10 (rank 9,10 — grade 3)
  const results = [
    { topicId: 'tp1', topicRank: 1,  gradeEquivalent: 1, passed: true  },
    { topicId: 'tp4', topicRank: 4,  gradeEquivalent: 1, passed: true  },
    { topicId: 'tp9', topicRank: 9,  gradeEquivalent: 3, passed: false },
    { topicId: 'tp10', topicRank: 10, gradeEquivalent: 3, passed: false },
  ]

  assert.equal(shouldStopEarly(results), true)
  const level = computeDemonstratedLevel(results, 'tp1', 1)
  assert.equal(level.topicId, 'tp4')
  assert.equal(level.gradeEquivalent, 1)
  assert.equal(placementGap(3, 1), 2)   // enrolled class 3, demonstrated grade 1 → gap 2
  assert.equal(gapMessageKey(2), 'track2.placement.gap.gap_2_plus')
})

test('scenario: child passes all topics — no early stop', () => {
  const results = [
    { topicId: 'tp1', topicRank: 1,  gradeEquivalent: 1, passed: true },
    { topicId: 'tp9', topicRank: 9,  gradeEquivalent: 3, passed: true },
    { topicId: 'tp13', topicRank: 13, gradeEquivalent: 4, passed: true },
  ]
  assert.equal(shouldStopEarly(results), false)
  const level = computeDemonstratedLevel(results, 'tp1', 1)
  assert.equal(level.topicId, 'tp13')
  assert.equal(level.gradeEquivalent, 4)
})

test('scenario: child fails from the very first topic', () => {
  const results = [
    { topicId: 'tp1', topicRank: 1, gradeEquivalent: 1, passed: false },
    { topicId: 'tp2', topicRank: 2, gradeEquivalent: 1, passed: false },
  ]
  assert.equal(shouldStopEarly(results), true)
  const level = computeDemonstratedLevel(results, 'tp1-fallback', 1)
  assert.equal(level.topicId, 'tp1-fallback')  // fallback
  assert.equal(level.gradeEquivalent, 1)
})
