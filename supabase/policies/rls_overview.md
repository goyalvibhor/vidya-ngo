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
