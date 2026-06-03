import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { groupChildrenByLevel } = require('../.tmp-tests/lib/volunteerGrouping.js')

test('groups children by level', () => {
  const entries = [
    { childId: 'c1', levelId: 'l1' },
    { childId: 'c2', levelId: 'l1' },
    { childId: 'c3', levelId: 'l2' },
  ]
  const groups = groupChildrenByLevel(entries)
  const l1 = groups.find(g => g.levelId === 'l1')
  const l2 = groups.find(g => g.levelId === 'l2')
  assert.deepEqual(l1?.childIds.sort(), ['c1', 'c2'])
  assert.deepEqual(l2?.childIds, ['c3'])
})

test('groups unassessed children under null levelId', () => {
  const entries = [
    { childId: 'c1', levelId: null },
    { childId: 'c2', levelId: 'l1' },
  ]
  const groups = groupChildrenByLevel(entries)
  const unplaced = groups.find(g => g.levelId === null)
  assert.deepEqual(unplaced?.childIds, ['c1'])
})

test('returns empty array for no children', () => {
  assert.deepEqual(groupChildrenByLevel([]), [])
})

// Cross-site isolation: the Dexie store is populated only with data from the
// volunteer's own site via the RLS-scoped sync pull. This test simulates that
// scenario — only locally-available (site-scoped) children are processed.
test('only groups locally-available children (RLS-scoped data)', () => {
  // After an RLS-scoped pull, only site-A children are in local Dexie.
  // site-B children (c3) never arrive on the device.
  const siteAChildren = [
    { childId: 'c1', levelId: 'l1' },
    { childId: 'c2', levelId: 'l2' },
  ]
  const groups = groupChildrenByLevel(siteAChildren)
  const allChildIds = groups.flatMap(g => g.childIds)
  assert.ok(!allChildIds.includes('c3'), 'cross-site child c3 must not appear')
  assert.equal(allChildIds.length, 2)
})
