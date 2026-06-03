import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { computeLessonScore } = require('../.tmp-tests/lib/scoring.js')

test('score is 100 when all items recognized', () => {
  assert.equal(computeLessonScore(3, 3), 100)
})

test('score is 0 when no items recognized', () => {
  assert.equal(computeLessonScore(0, 3), 0)
})

test('score is 67 when 2 of 3 items recognized', () => {
  assert.equal(computeLessonScore(2, 3), 67)
})

test('score rounds to nearest integer', () => {
  assert.equal(computeLessonScore(1, 3), 33) // 33.33... → 33
})

test('returns 0 when totalItems is 0 (guards division by zero)', () => {
  assert.equal(computeLessonScore(0, 0), 0)
})
