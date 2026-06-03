import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  pullServerState,
  pushOrderedQueue,
  shouldApplyRemoteActivity,
  syncOnce,
} = require('../.tmp-tests/lib/syncCore.js')

function createStore(seed = {}) {
  const state = {
    queue: seed.queue ?? [],
    child_profiles: seed.child_profiles ?? [],
    progress: seed.progress ?? [],
    assessments: seed.assessments ?? [],
    enrollments: seed.enrollments ?? [],
    sessions: seed.sessions ?? [],
    attendance: seed.attendance ?? [],
    regions: seed.regions ?? [],
    sites: seed.sites ?? [],
    reference_subjects: seed.reference_subjects ?? [],
    levels: seed.levels ?? [],
    lessons: seed.lessons ?? [],
    content_assets: seed.content_assets ?? [],
  }

  const byId = table => new Map(state[table].map(row => [row.id, row]))

  return {
    state,
    async getQueue() {
      return [...state.queue].sort((a, b) => a.client_ts - b.client_ts)
    },
    async deleteQueueItem(id) {
      state.queue = state.queue.filter(item => item.id !== id)
    },
    async markSynced(table, id, syncedAt) {
      state[table] = state[table].map(row =>
        row.id === id ? { ...row, synced_at: syncedAt } : row
      )
    },
    async getLocalRow(table, id) {
      return byId(table).get(id) ?? null
    },
    async getReferenceTable(table) {
      return state[table]
    },
    async putReferenceTable(table, rows) {
      state[table] = rows
    },
    async getActivityTable(table) {
      return state[table]
    },
    async putActivityRows(table, rows) {
      const rowsById = byId(table)
      for (const row of rows) rowsById.set(row.id, row)
      state[table] = [...rowsById.values()]
    },
    async ensureChildSynced(localChildId) {
      const child = state.child_profiles.find(row => row.id === localChildId)
      if (!child) return localChildId
      if (!child.consent) return null
      child.server_user_id = child.server_user_id ?? child.id
      child.synced_at = child.synced_at ?? 1
      return child.server_user_id
    },
  }
}

function createRemote(seed = {}) {
  const state = {
    progress: seed.progress ?? [],
    assessments: seed.assessments ?? [],
    enrollments: seed.enrollments ?? [],
    sessions: seed.sessions ?? [],
    attendance: seed.attendance ?? [],
    regions: seed.regions ?? [],
    sites: seed.sites ?? [],
    reference_subjects: seed.reference_subjects ?? [],
    levels: seed.levels ?? [],
    lessons: seed.lessons ?? [],
    content_assets: seed.content_assets ?? [],
  }
  const calls = []

  return {
    state,
    calls,
    failAfter: seed.failAfter ?? null,
    async upsertActivity(table, row) {
      calls.push({ table, row })
      if (this.failAfter !== null && calls.length > this.failAfter) {
        return { error: 'network dropped' }
      }
      const index = state[table].findIndex(existing => existing.id === row.id)
      if (index === -1) state[table].push(row)
      else state[table][index] = row
      return { error: null }
    },
    async fetchReference(table) {
      return { rows: state[table], error: null }
    },
    async fetchActivity(table) {
      return { rows: state[table], error: null }
    },
  }
}

const context = { volunteerId: 'volunteer-1', siteId: 'site-1' }

test('offline to online drains ordered queue and pulls server state', async () => {
  const store = createStore({
    queue: [{ id: 'q1', table: 'progress', row_id: 'p1', client_ts: 10 }],
    child_profiles: [{ id: 'child-1', consent: true }],
    progress: [{ id: 'p1', child_id: 'child-1', lesson_id: 'l1', status: 'completed', score: 100, client_ts: 10 }],
  })
  const remote = createRemote({
    reference_subjects: [{ id: 's1', name: 'Reading' }],
  })

  const result = await syncOnce(store, remote, context, () => 99)

  assert.equal(result.error, null)
  assert.equal(store.state.queue.length, 0)
  assert.equal(remote.state.progress.length, 1)
  assert.equal(remote.state.progress[0].user_id, 'child-1')
  assert.deepEqual(store.state.reference_subjects, [{ id: 's1', name: 'Reading' }])
})

test('dropped connection mid-push leaves remaining queue and retry does not duplicate', async () => {
  const store = createStore({
    queue: [
      { id: 'q1', table: 'progress', row_id: 'p1', client_ts: 10 },
      { id: 'q2', table: 'progress', row_id: 'p2', client_ts: 20 },
    ],
    child_profiles: [{ id: 'child-1', consent: true }],
    progress: [
      { id: 'p1', child_id: 'child-1', lesson_id: 'l1', status: 'completed', score: 80, client_ts: 10 },
      { id: 'p2', child_id: 'child-1', lesson_id: 'l2', status: 'completed', score: 90, client_ts: 20 },
    ],
  })
  const remote = createRemote({ failAfter: 1 })

  const failed = await pushOrderedQueue(store, remote, context, () => 99)
  assert.equal(failed.error, 'network dropped')
  assert.deepEqual(store.state.queue.map(item => item.id), ['q2'])
  assert.equal(remote.state.progress.length, 1)

  remote.failAfter = null
  const retried = await pushOrderedQueue(store, remote, context, () => 100)
  assert.equal(retried.error, null)
  assert.equal(store.state.queue.length, 0)
  assert.deepEqual(remote.state.progress.map(row => row.id).sort(), ['p1', 'p2'])
})

test('reference refresh is server-wins', async () => {
  const store = createStore({
    levels: [{ id: 'level-1', name: 'Old', subject_id: 's1', rank: 1 }],
  })
  const remote = createRemote({
    levels: [{ id: 'level-2', name: 'Server', subject_id: 's1', rank: 2 }],
  })

  const result = await pullServerState(store, remote)

  assert.equal(result.error, null)
  assert.deepEqual(store.state.levels, [{ id: 'level-2', name: 'Server', subject_id: 's1', rank: 2 }])
})

test('last-write-wins applies newer activity rows only', async () => {
  assert.equal(shouldApplyRemoteActivity({ id: 'p1', client_ts: 20 }, { id: 'p1', client_ts: 10 }), false)
  assert.equal(shouldApplyRemoteActivity({ id: 'p1', client_ts: 10 }, { id: 'p1', client_ts: 20 }), true)

  const store = createStore({
    progress: [{ id: 'p1', child_id: 'child-1', lesson_id: 'l1', status: 'completed', score: 70, client_ts: 20 }],
  })
  const remote = createRemote({
    progress: [
      { id: 'p1', user_id: 'child-1', lesson_id: 'l1', status: 'completed', score: 10, client_ts: 10 },
      { id: 'p2', user_id: 'child-1', lesson_id: 'l2', status: 'completed', score: 90, client_ts: 30 },
    ],
  })

  await pullServerState(store, remote)

  assert.equal(store.state.progress.find(row => row.id === 'p1').score, 70)
  assert.equal(store.state.progress.find(row => row.id === 'p2').score, 90)
})
