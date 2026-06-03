import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { computePlacementLevel, computeLevelMovement } = require('../.tmp-tests/lib/placement.js')

test('places child at highest passed level', () => {
  const results = [
    { level_id: 'l1', rank: 1, passed: true },
    { level_id: 'l2', rank: 2, passed: true },
    { level_id: 'l3', rank: 3, passed: false },
  ]
  assert.equal(computePlacementLevel(results, 'l1'), 'l2')
})

test('falls back to fallbackLevelId when no level is passed', () => {
  const results = [{ level_id: 'l1', rank: 1, passed: false }]
  assert.equal(computePlacementLevel(results, 'l1'), 'l1')
})

test('places at first level when only beginner passes', () => {
  const results = [
    { level_id: 'l1', rank: 1, passed: true },
    { level_id: 'l2', rank: 2, passed: false },
  ]
  assert.equal(computePlacementLevel(results, 'l1'), 'l1')
})

test('places at story level when all levels pass', () => {
  const results = [
    { level_id: 'l1', rank: 1, passed: true },
    { level_id: 'l2', rank: 2, passed: true },
    { level_id: 'l3', rank: 3, passed: true },
  ]
  assert.equal(computePlacementLevel(results, 'l1'), 'l3')
})

test('computeLevelMovement returns correct delta and handles nulls', () => {
  assert.equal(computeLevelMovement(1, 3), 2)
  assert.equal(computeLevelMovement(3, 3), 0)
  assert.equal(computeLevelMovement(3, 2), -1)
  assert.equal(computeLevelMovement(null, 3), null)
  assert.equal(computeLevelMovement(1, null), null)
  assert.equal(computeLevelMovement(null, null), null)
})
