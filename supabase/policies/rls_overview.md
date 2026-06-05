# RLS Policy Overview

Human-readable summary of every policy in the initial migration.
The authoritative source is `../migrations/20260101000000_initial_schema.sql`.

## Helper functions

Two `security definer` functions expose the current user's role and site without
triggering recursive RLS on the `users` table:

| Function | Returns |
|---|---|
| `public.current_user_role()` | `user_role` enum for `auth.uid()` |
| `public.current_user_site_id()` | `uuid` of the current user's site |

## Reference tables

`regions`, `sites`, `subjects`, `levels`, `lessons`, `content_assets`

| Operation | Who |
|---|---|
| SELECT | Any authenticated user |
| INSERT / UPDATE / DELETE | `admin` only |

Rationale: reference data is server-owned. Volunteers and learners consume it read-only on device.

## users

| Operation | Who |
|---|---|
| SELECT | admin: all rows; learner: own row; parent: own + rows where `guardian_id = self`; volunteer: rows at their `site_id` where `consent = true OR created_by = self` |
| INSERT | volunteer (learner role only, own site); admin |
| UPDATE | volunteer (learner rows at own site); user updates own row (e.g. language); admin |

**Consent gate:** a child row with `consent = false` is only visible to the volunteer who created it (`created_by`) and admins until a guardian sets `consent = true`.

## enrollments / assessments / progress

| Operation | Who |
|---|---|
| SELECT | admin; learner (own); parent (own children); volunteer (learners at own site, consent gate applies) |
| INSERT | admin; learner (progress only, own rows); volunteer (learners at own site) |
| UPDATE | same as INSERT |

## sessions

| Operation | Who |
|---|---|
| SELECT | admin; session creator (`run_by`); volunteer at same site |
| INSERT | volunteer (`run_by = self`, own site); admin |
| UPDATE | admin; volunteer who owns the session (`run_by = self`) |

## attendance

| Operation | Who |
|---|---|
| SELECT | admin; learner (own); parent (own children); volunteer (sessions they run or at their site) |
| INSERT | admin; volunteer who owns the session |
| UPDATE | admin; volunteer who owns the session |

## What is NOT allowed (verify these in tests)

- A volunteer reading users or progress from another site.
- A learner reading another learner's progress.
- A donor reading any user rows.
- A child record with `consent = false` being visible to any volunteer other than the creator.

---

## Track 2 numeracy tables (migration 20260602000000)

### numeracy_topics / numeracy_concepts / numeracy_items (content tables)

| Operation | Who |
|---|---|
| SELECT | Any authenticated user |
| INSERT / UPDATE / DELETE | `admin` only |

Rationale: content is authored by admins; all users can read it to run the learning loop.

### numeracy_learner_profile

| Operation | Who |
|---|---|
| SELECT | admin: all; learner: own row; parent: own children; volunteer: site's children (consent gate) |
| INSERT | volunteer (own site, consent = true); admin |
| UPDATE | volunteer (own site); admin |

### numeracy_placements

| Operation | Who |
|---|---|
| SELECT | same as `numeracy_learner_profile` |
| INSERT | volunteer (own site, consent gate); admin |

Baseline and reassessment placements are written by volunteers at onboarding and periodic check-ins.

### numeracy_mastery

| Operation | Who |
|---|---|
| SELECT | admin; learner (own); parent (own children); volunteer (site's children, consent gate) |
| INSERT / UPDATE | admin; learner (own rows) |

Written by the learner as they complete concept practice sets.

### numeracy_checktest_results

Same role matrix as `numeracy_mastery`.

Written by the learner when a topic check-test is completed.

### numeracy_attempts

| Operation | Who |
|---|---|
| SELECT | admin; learner (own); volunteer (site's children, consent gate) |
| INSERT | admin; learner (own rows only) |

Append-only attempt log; used for gap computation queries.

### Key invariants (verify with rls_test.mjs)

1. Volunteer at site A **cannot** read attempts for a child at site B.
2. Parent **can** read their own child's mastery/attempts; **cannot** read another child's.
3. Learner **can** read and write their own rows; **cannot** read another learner's rows.
4. Donor (no policy) is denied on all Track 2 tables.
5. A child without `consent = true` is invisible to any volunteer other than their creator.
