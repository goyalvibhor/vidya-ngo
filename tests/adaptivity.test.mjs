import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { pickNextLesson, MASTERY_THRESHOLD } = require('../.tmp-tests/lib/adaptivity.js')

const lessons = ['l1', 'l2', 'l3']

test('returns 0 when no progress exists', () => {
  assert.equal(pickNextLesson(lessons, []), 0)
})

test('skips mastered lessons and returns first unstarted', () => {
  const progress = [{ lesson_id: 'l1', score: 80, status: 'completed' }]
  assert.equal(pickNextLesson(lessons, progress), 1)
})

test('returns -1 when all lessons are mastered', () => {
  const progress = [
    { lesson_id: 'l1', score: 70, status: 'completed' },
    { lesson_id: 'l2', score: 80, status: 'completed' },
    { lesson_id: 'l3', score: 90, status: 'completed' },
  ]
  assert.equal(pickNextLesson(lessons, progress), -1)
})

test('re-serves the lesson with the lowest score below threshold', () => {
  const progress = [
    { lesson_id: 'l1', score: 40, status: 'completed' },
    { lesson_id: 'l2', score: 20, status: 'completed' },
    { lesson_id: 'l3', score: 70, status: 'completed' },
  ]
  // l2 has score 20 < MASTERY_THRESHOLD, l1 has 40 < threshold; l2 is lowest
  assert.equal(pickNextLesson(lessons, progress), 1)
})

test('returns -1 for empty lessons array', () => {
  assert.equal(pickNextLesson([], []), -1)
})

test('unstarted lesson takes priority over a needs-work lesson', () => {
  const progress = [
    { lesson_id: 'l1', score: 10, status: 'completed' }, // needs work
    // l2 and l3 unstarted
  ]
  assert.equal(pickNextLesson(lessons, progress), 1)
})
