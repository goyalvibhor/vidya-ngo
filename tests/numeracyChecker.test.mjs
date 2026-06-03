import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  checkMcq,
  checkNumeric,
  checkStep,
  checkAnswer,
  computeConceptMastery,
  computeChecktestResult,
  computeGap,
  demonstratedLevelGrade,
} = require('../.tmp-tests/lib/numeracyChecker.js')

// ── checkMcq ─────────────────────────────────────────────────────────────────

test('checkMcq: correct when selected_index matches correct_index', () => {
  const answer = { options: ['6', '7', '8', '9'], correct_index: 1 }
  assert.deepEqual(checkMcq(answer, { selected_index: 1 }), { correct: true, hint: undefined })
})

test('checkMcq: wrong index returns correct:false with hint', () => {
  const answer = { options: ['6', '7', '8', '9'], correct_index: 1, hint: 'Count your fingers.' }
  const r = checkMcq(answer, { selected_index: 0 })
  assert.equal(r.correct, false)
  assert.equal(r.hint, 'Count your fingers.')
})

test('checkMcq: wrong index with no hint returns undefined hint', () => {
  const answer = { options: ['6', '7', '8'], correct_index: 2 }
  const r = checkMcq(answer, { selected_index: 0 })
  assert.equal(r.correct, false)
  assert.equal(r.hint, undefined)
})

test('checkMcq: last option is correct', () => {
  const answer = { options: ['A', 'B', 'C', 'D'], correct_index: 3 }
  assert.equal(checkMcq(answer, { selected_index: 3 }).correct, true)
  assert.equal(checkMcq(answer, { selected_index: 2 }).correct, false)
})

// ── checkNumeric ──────────────────────────────────────────────────────────────

test('checkNumeric: exact match is correct', () => {
  const r = checkNumeric({ value: 37 }, { value: 37 })
  assert.equal(r.correct, true)
  assert.equal(r.hint, undefined)
})

test('checkNumeric: wrong value returns false with hint', () => {
  const r = checkNumeric({ value: 37, hint: 'Add ones first.' }, { value: 30 })
  assert.equal(r.correct, false)
  assert.equal(r.hint, 'Add ones first.')
})

test('checkNumeric: zero is a valid answer', () => {
  assert.equal(checkNumeric({ value: 0 }, { value: 0 }).correct, true)
  assert.equal(checkNumeric({ value: 0 }, { value: 1 }).correct, false)
})

test('checkNumeric: treats 10 and 9 as different values', () => {
  assert.equal(checkNumeric({ value: 10 }, { value: 9 }).correct, false)
  assert.equal(checkNumeric({ value: 10 }, { value: 10 }).correct, true)
})

// ── checkStep ────────────────────────────────────────────────────────────────

// Fixture: "23 + 14 = ?" broken into 3 steps
const STEP_ANSWER = {
  steps: [
    { prompt: 'Add the ones: 3 + 4 = ?',  value: 7,  hint: 'Look at the right column.' },
    { prompt: 'Add the tens: 2 + 1 = ?',   value: 3,  hint: 'Look at the left column.' },
    { prompt: 'Write the full answer.',     value: 37 },   // no per-step hint
  ],
  hint: 'Start with the ones (right side).',
}

test('checkStep: all steps correct returns correct:true and wrong_step:-1', () => {
  const r = checkStep(STEP_ANSWER, { values: [7, 3, 37] })
  assert.equal(r.correct, true)
  assert.equal(r.wrong_step, -1)
  assert.equal(r.hint, undefined)
})

test('checkStep: first step wrong returns wrong_step:0 with per-step hint', () => {
  const r = checkStep(STEP_ANSWER, { values: [8, 3, 37] })
  assert.equal(r.correct, false)
  assert.equal(r.wrong_step, 0)
  assert.equal(r.hint, 'Look at the right column.')
})

test('checkStep: second step wrong returns wrong_step:1 with per-step hint', () => {
  const r = checkStep(STEP_ANSWER, { values: [7, 4, 37] })
  assert.equal(r.correct, false)
  assert.equal(r.wrong_step, 1)
  assert.equal(r.hint, 'Look at the left column.')
})

test('checkStep: third step wrong (no per-step hint) falls back to overall hint', () => {
  const r = checkStep(STEP_ANSWER, { values: [7, 3, 99] })
  assert.equal(r.correct, false)
  assert.equal(r.wrong_step, 2)
  assert.equal(r.hint, 'Start with the ones (right side).')
})

test('checkStep: fewer values supplied than steps treats missing as wrong', () => {
  const r = checkStep(STEP_ANSWER, { values: [7] })
  assert.equal(r.correct, false)
  assert.equal(r.wrong_step, 1)
})

test('checkStep: empty values array fails at step 0', () => {
  const r = checkStep(STEP_ANSWER, { values: [] })
  assert.equal(r.correct, false)
  assert.equal(r.wrong_step, 0)
})

// ── checkAnswer dispatch ──────────────────────────────────────────────────────

test('checkAnswer: dispatches MCQ correctly', () => {
  const answer = { options: ['53', '67', '57', '52'], correct_index: 2 }
  assert.equal(checkAnswer('mcq', answer, { selected_index: 2 }).correct, true)
  assert.equal(checkAnswer('mcq', answer, { selected_index: 0 }).correct, false)
})

test('checkAnswer: dispatches numeric correctly', () => {
  const answer = { value: 53 }
  assert.equal(checkAnswer('numeric', answer, { value: 53 }).correct, true)
  assert.equal(checkAnswer('numeric', answer, { value: 35 }).correct, false)
})

test('checkAnswer: dispatches step correctly', () => {
  const answer = { steps: [{ prompt: 'q', value: 4 }] }
  assert.equal(checkAnswer('step', answer, { values: [4] }).correct, true)
  assert.equal(checkAnswer('step', answer, { values: [5] }).correct, false)
})

// ── computeConceptMastery ─────────────────────────────────────────────────────

const IND = ['i1', 'i2', 'i3', 'i4']  // 4 independent item IDs

test('conceptMastery: 4/4 correct → mastered, score 100', () => {
  const attempts = IND.map(id => ({ item_id: id, correct: true }))
  const r = computeConceptMastery(attempts, IND, 80)
  assert.equal(r.mastered, true)
  assert.equal(r.score, 100)
})

test('conceptMastery: 3/4 correct → 75, not mastered at threshold 80', () => {
  const attempts = [
    { item_id: 'i1', correct: true },
    { item_id: 'i2', correct: true },
    { item_id: 'i3', correct: true },
    { item_id: 'i4', correct: false },
  ]
  const r = computeConceptMastery(attempts, IND, 80)
  assert.equal(r.mastered, false)
  assert.equal(r.score, 75)
})

test('conceptMastery: 4/4 with threshold 75 → mastered', () => {
  const attempts = IND.map(id => ({ item_id: id, correct: true }))
  assert.equal(computeConceptMastery(attempts, IND, 75).mastered, true)
})

test('conceptMastery: retries — latest attempt wins (wrong then right → right)', () => {
  const attempts = [
    { item_id: 'i1', correct: false },  // first try: wrong
    { item_id: 'i2', correct: true },
    { item_id: 'i3', correct: true },
    { item_id: 'i4', correct: true },
    { item_id: 'i1', correct: true },   // retry: right — overwrites
  ]
  const r = computeConceptMastery(attempts, IND, 80)
  assert.equal(r.score, 100)
  assert.equal(r.mastered, true)
})

test('conceptMastery: retries — wrong last attempt counts against the child', () => {
  const attempts = [
    { item_id: 'i1', correct: true },   // first try right
    { item_id: 'i2', correct: true },
    { item_id: 'i3', correct: true },
    { item_id: 'i4', correct: true },
    { item_id: 'i1', correct: false },  // retry wrong — now counts as wrong
  ]
  const r = computeConceptMastery(attempts, IND, 80)
  assert.equal(r.score, 75)
  assert.equal(r.mastered, false)
})

test('conceptMastery: guided/worked-example attempt IDs are ignored', () => {
  const attempts = [
    { item_id: 'guided-x', correct: true },  // not in IND → ignored
    { item_id: 'worked-y', correct: true },  // ignored
    { item_id: 'i1', correct: false },
    { item_id: 'i2', correct: false },
  ]
  const r = computeConceptMastery(attempts, IND, 80)
  // 2 attempted, both wrong, 2 not attempted → 0%
  assert.equal(r.score, 0)
  assert.equal(r.mastered, false)
})

test('conceptMastery: denominator is total items, not attempts (unattempted = wrong)', () => {
  // Only 2 of 4 items attempted, both correct → 50%, not 100%
  const attempts = [
    { item_id: 'i1', correct: true },
    { item_id: 'i2', correct: true },
  ]
  const r = computeConceptMastery(attempts, IND, 80)
  assert.equal(r.score, 50)
  assert.equal(r.mastered, false)
})

test('conceptMastery: no independent items defined → not mastered, score 0', () => {
  assert.deepEqual(computeConceptMastery([], [], 80), { mastered: false, score: 0 })
})

test('conceptMastery: no attempts at all → not mastered, score 0', () => {
  assert.deepEqual(computeConceptMastery([], IND, 80), { mastered: false, score: 0 })
})

// ── computeChecktestResult ────────────────────────────────────────────────────

const CT = ['c1', 'c2', 'c3', 'c4', 'c5']  // 5 checktest item IDs

test('checktestResult: 5/5 correct → passed, score 100', () => {
  const attempts = CT.map(id => ({ item_id: id, correct: true }))
  const r = computeChecktestResult(attempts, CT, 80)
  assert.equal(r.passed, true)
  assert.equal(r.score, 100)
})

test('checktestResult: 4/5 correct → 80% → exactly meets threshold → passed', () => {
  const attempts = [
    { item_id: 'c1', correct: true },
    { item_id: 'c2', correct: true },
    { item_id: 'c3', correct: true },
    { item_id: 'c4', correct: true },
    { item_id: 'c5', correct: false },
  ]
  const r = computeChecktestResult(attempts, CT, 80)
  assert.equal(r.passed, true)
  assert.equal(r.score, 80)
})

test('checktestResult: 3/5 correct → 60% → not passed at threshold 80', () => {
  const attempts = [
    { item_id: 'c1', correct: true },
    { item_id: 'c2', correct: true },
    { item_id: 'c3', correct: true },
    { item_id: 'c4', correct: false },
    { item_id: 'c5', correct: false },
  ]
  const r = computeChecktestResult(attempts, CT, 80)
  assert.equal(r.passed, false)
  assert.equal(r.score, 60)
})

test('checktestResult: latest attempt wins on retry', () => {
  const attempts = [
    { item_id: 'c1', correct: false },
    { item_id: 'c2', correct: true },
    { item_id: 'c3', correct: true },
    { item_id: 'c4', correct: true },
    { item_id: 'c5', correct: true },
    { item_id: 'c1', correct: true },  // retry
  ]
  const r = computeChecktestResult(attempts, CT, 80)
  assert.equal(r.score, 100)
  assert.equal(r.passed, true)
})

test('checktestResult: empty items → not passed, score 0', () => {
  assert.deepEqual(computeChecktestResult([], [], 80), { passed: false, score: 0 })
})

test('checktestResult: no attempts → not passed, score 0', () => {
  assert.deepEqual(computeChecktestResult([], CT, 80), { passed: false, score: 0 })
})

// ── computeGap ────────────────────────────────────────────────────────────────

test('computeGap: class 3 at grade 1 → gap 2', () => {
  assert.equal(computeGap(3, 1), 2)
})

test('computeGap: at grade level → gap 0', () => {
  assert.equal(computeGap(3, 3), 0)
})

test('computeGap: above grade level clamps to 0 (never negative)', () => {
  assert.equal(computeGap(2, 3), 0)
  assert.equal(computeGap(1, 5), 0)
})

test('computeGap: class 5 at grade 1 → gap 4', () => {
  assert.equal(computeGap(5, 1), 4)
})

test('computeGap: pre-baseline sentinel (demonstrated=0) → gap equals enrolled grade', () => {
  assert.equal(computeGap(4, 0), 4)
  assert.equal(computeGap(1, 0), 1)
})

test('computeGap: gap closure = baseline gap minus current gap', () => {
  const baselineGap = computeGap(3, 1)   // child enrolled in class 3, placed at grade 1 → gap 2
  const currentGap  = computeGap(3, 2)   // after progress: now at grade 2 → gap 1
  assert.equal(baselineGap - currentGap, 1)   // closed 1 grade
})

// ── demonstratedLevelGrade ────────────────────────────────────────────────────

const TOPICS = [
  { id: 'topic-1a', grade_equivalent: 1 },
  { id: 'topic-1b', grade_equivalent: 1 },
  { id: 'topic-2a', grade_equivalent: 2 },
  { id: 'topic-3a', grade_equivalent: 3 },
  { id: 'topic-4a', grade_equivalent: 4 },
]

test('demonstratedLevelGrade: highest grade_equivalent of passed topics', () => {
  assert.equal(demonstratedLevelGrade(['topic-1a', 'topic-1b', 'topic-2a'], TOPICS), 2)
})

test('demonstratedLevelGrade: all topics passed → highest grade (4)', () => {
  assert.equal(demonstratedLevelGrade(TOPICS.map(t => t.id), TOPICS), 4)
})

test('demonstratedLevelGrade: only grade-1 topics passed → 1', () => {
  assert.equal(demonstratedLevelGrade(['topic-1a'], TOPICS), 1)
})

test('demonstratedLevelGrade: no topics passed → 0 (pre-baseline sentinel)', () => {
  assert.equal(demonstratedLevelGrade([], TOPICS), 0)
})

test('demonstratedLevelGrade: unknown topic id is ignored', () => {
  assert.equal(demonstratedLevelGrade(['does-not-exist'], TOPICS), 0)
})

test('demonstratedLevelGrade: empty topics list → 0', () => {
  assert.equal(demonstratedLevelGrade(['topic-1a'], []), 0)
})
