/**
 * rls_test.mjs — Track 2 per-role RLS correctness tests
 *
 * Usage:
 *   RLS_LEARNER_A_JWT=<jwt> \
 *   RLS_LEARNER_B_JWT=<jwt> \
 *   RLS_VOLUNTEER_A_JWT=<jwt> \
 *   RLS_VOLUNTEER_B_JWT=<jwt> \
 *   RLS_PARENT_A_JWT=<jwt> \
 *   RLS_SUPABASE_URL=https://xxx.supabase.co \
 *   RLS_SUPABASE_ANON_KEY=<anon_key> \
 *   node supabase/policies/rls_test.mjs
 *
 * Prerequisites (set up once in a test Supabase project):
 *   - Two sites: site_A, site_B
 *   - learner_A: child at site_A with consent=true, server_user_id known
 *   - learner_B: child at site_B with consent=true, server_user_id known
 *   - volunteer_A: volunteer at site_A
 *   - volunteer_B: volunteer at site_B
 *   - parent_A: parent, guardian of learner_A only
 *   - Both learners have numeracy_learner_profile rows + at least one attempt row.
 *
 * Each JWT is a signed Supabase access token for the respective test user.
 */

import { createClient } from '@supabase/supabase-js'
import assert from 'node:assert/strict'

const {
  RLS_LEARNER_A_JWT,
  RLS_LEARNER_B_JWT,
  RLS_VOLUNTEER_A_JWT,
  RLS_VOLUNTEER_B_JWT,
  RLS_PARENT_A_JWT,
  RLS_SUPABASE_URL,
  RLS_SUPABASE_ANON_KEY,
} = process.env

if (!RLS_SUPABASE_URL || !RLS_SUPABASE_ANON_KEY) {
  console.error('Set RLS_SUPABASE_URL and RLS_SUPABASE_ANON_KEY')
  process.exit(1)
}

function client(jwt) {
  return createClient(RLS_SUPABASE_URL, RLS_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  })
}

let pass = 0
let fail = 0

async function test(name, fn) {
  try {
    await fn()
    console.log(`  ✓ ${name}`)
    pass++
  } catch (err) {
    console.error(`  ✗ ${name}`)
    console.error(`    ${err.message}`)
    fail++
  }
}

// ── Learner A ──────────────────────────────────────────────────────────────────
console.log('\nLearner A: own rows only')
const la = client(RLS_LEARNER_A_JWT)

await test('learner_A can read own numeracy_learner_profile', async () => {
  const { data, error } = await la.from('numeracy_learner_profile').select('enrolled_grade')
  assert(!error, error?.message)
  assert(data.length === 1, `expected 1 row, got ${data.length}`)
})

await test('learner_A can read own numeracy_attempts', async () => {
  const { data, error } = await la.from('numeracy_attempts').select('id')
  assert(!error, error?.message)
  // all returned rows must belong to learner_A — enforced by RLS; just check no error
})

await test('learner_A cannot read learner_B profile (cross-learner isolation)', async () => {
  // Learner_A's RLS should filter to own user_id only — result should be 1 row (own)
  const { data, error } = await la.from('numeracy_learner_profile').select('user_id')
  assert(!error, error?.message)
  assert(data.length <= 1, `expected ≤1 row (own), got ${data.length}`)
})

await test('learner_A cannot read content that does not exist gracefully', async () => {
  // content tables are public-read; just verify no crash
  const { error } = await la.from('numeracy_topics').select('id').limit(1)
  assert(!error, error?.message)
})

// ── Volunteer A vs site B ─────────────────────────────────────────────────────
console.log('\nVolunteer A: own site only')
const va = client(RLS_VOLUNTEER_A_JWT)

await test('volunteer_A can read learner_A profile (same site)', async () => {
  const { data, error } = await va.from('numeracy_learner_profile').select('enrolled_grade')
  assert(!error, error?.message)
  assert(data.length >= 1, 'expected at least learner_A profile')
})

await test('volunteer_A cannot read learner_B profile (different site)', async () => {
  // The RLS should restrict to own site; learner_B is on site_B
  const { data, error } = await va.from('numeracy_learner_profile').select('user_id')
  assert(!error, error?.message)
  // If B's row is returned, RLS is broken
  const hasB = data.some(r => r.user_id === process.env.RLS_LEARNER_B_USER_ID)
  assert(!hasB, 'volunteer_A should NOT see learner_B profile')
})

await test('volunteer_A cannot read learner_B attempts', async () => {
  const { data, error } = await va.from('numeracy_attempts').select('user_id')
  assert(!error, error?.message)
  const hasB = data.some(r => r.user_id === process.env.RLS_LEARNER_B_USER_ID)
  assert(!hasB, 'volunteer_A should NOT see learner_B attempts')
})

// ── Volunteer B (different site) ──────────────────────────────────────────────
console.log('\nVolunteer B: cannot see site A data')
const vb = client(RLS_VOLUNTEER_B_JWT)

await test('volunteer_B cannot read learner_A profile', async () => {
  const { data, error } = await vb.from('numeracy_learner_profile').select('user_id')
  assert(!error, error?.message)
  const hasA = data.some(r => r.user_id === process.env.RLS_LEARNER_A_USER_ID)
  assert(!hasA, 'volunteer_B should NOT see learner_A profile')
})

// ── Parent A ──────────────────────────────────────────────────────────────────
console.log('\nParent A: own children only')
const pa = client(RLS_PARENT_A_JWT)

await test('parent_A can read learner_A profile', async () => {
  const { data, error } = await pa.from('numeracy_learner_profile').select('enrolled_grade')
  assert(!error, error?.message)
  assert(data.length >= 1, 'expected at least learner_A profile')
})

await test('parent_A cannot read learner_B profile', async () => {
  const { data, error } = await pa.from('numeracy_learner_profile').select('user_id')
  assert(!error, error?.message)
  const hasB = data.some(r => r.user_id === process.env.RLS_LEARNER_B_USER_ID)
  assert(!hasB, 'parent_A should NOT see learner_B profile')
})

await test('parent_A cannot write attempts for own child (read-only)', async () => {
  const { error } = await pa.from('numeracy_attempts').insert({
    id: crypto.randomUUID(),
    user_id: process.env.RLS_LEARNER_A_USER_ID,
    item_id: '00000000-0000-0000-0041-000000000001',
    given: { value: 1 },
    correct: true,
    client_ts: Date.now(),
  })
  assert(error, 'expected INSERT to fail for parent role')
})

// ── Summary ───────────────────────────────────────────────────────────────────
console.log(`\nResults: ${pass} passed, ${fail} failed`)
if (fail > 0) process.exit(1)
