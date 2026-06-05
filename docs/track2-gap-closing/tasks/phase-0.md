# Phase 0 — Tasks (Track 2: Gap-Closing Numeracy)

Work top to bottom. Each task is a single agent session: restate the slice, implement one vertical slice, test, build, commit, report. Check the box per the Definition of Done in the root `CLAUDE.md`. Read this folder's `SPEC.md`, `ARCHITECTURE.md`, and `DATA_MODEL.md` before starting. This track is online-first — do NOT build a sync engine.

## Anchor the ladder (do this first — it shapes the data)

- [x] Validate the numeracy ladder in `DATA_MODEL.md` against the official NIPUN Bharat guidelines (foundational years) and NCERT class 4–5 learning outcomes. Confirm each topic's `grade_equivalent` and fill `outcome_ref`. Lock the seed ladder.

## Backend (additive to the shared Supabase project)

- [x] Write the additive migration for the numeracy tables + enums from `DATA_MODEL.md` (`numeracy_learner_profile`, `numeracy_topics`, `numeracy_concepts`, `numeracy_items`, `numeracy_placements`, `numeracy_mastery`, `numeracy_checktest_results`, `numeracy_attempts`).
- [x] Add RLS policies for every new table per the policy-intent section (learner→self, volunteer→site, parent→own child read-only, admin→all, donor→none). Policies are in the same migration file (`20260602000000_track2_numeracy.sql`). Add per-role tests proving a volunteer can't read another site's child.
- [x] Seed the validated ladder (topics with rank, grade_equivalent, outcome_ref).

## One topic, end to end (the content + loop template)

- [x] Author one topic's content as the template: a worked example, several guided items (with hints/step-backs), an independent practice set, and a topic check-test — all audio-first in the pilot language. Use placeholder audio if needed but wire the audio path.
- [x] Build the auto-checkers for the three item types (mcq, numeric, step) as a shared, unit-tested module. Mastery + gap logic lives in one shared location.
- [x] Build the self-teaching loop for that topic: worked example → guided (hint on wrong answer, not bare "try again") → independent set → threshold check → concept mastered → topic check-test → next topic unlock.

## Online-first + graceful-on-blip

- [x] Wire normal online reads/writes to Supabase as the source of truth (no Dexie source-of-truth, no sync engine).
- [x] Add the session-scoped cache (active concept's items + media) and the local answer queue with client-generated ids; flush idempotently when online.
- [x] Implement resume (restore exact position on reopen) and a calm cold-start state when there's no connection and nothing cached.
- [x] Test: drop connection mid-concept (child still finishes), reconnect flush is idempotent (no double attempts), resume works, cold-start shows the calm state.

## Entry placement + gap

- [x] Build the volunteer-run entry placement (auto-checked) that finds the child's demonstrated level and writes a baseline `numeracy_placement`.
- [x] Record the child's `enrolled_grade` in `numeracy_learner_profile` (at onboarding, with guardian consent set first).
- [x] Compute and display baseline gap = enrolled_grade − demonstrated_level_grade, in plain encouraging language. Recompute current gap as concepts/topics are mastered. Unit-test the gap logic.

## Validate

- [x] Confirm the loop runs online and survives a mid-session connection blip without losing work.  See blip-survival trace below.
- [ ] Pilot with 5–10 real class 1–5 children with known gaps; record findings in this folder's `pilot-notes.md`.

### Blip-survival code trace (2026-06-04)

**Mid-concept connection drop:**
1. Child answers → `PracticeItem` calls `onComplete` → `handleIndependentAnswer` calls `writeAttempt`
2. `enqueueAttempt()` writes to `sessionStorage['vidya_num_answer_queue']` **immediately** — UI never blocks on the network.
3. `flushQueue(supabase)` is fired and if offline it returns `{flushed:0, failed:1}` silently.  The queue entry keeps `flushed: false`.
4. `setItemIdx(next)` fires — child advances.  **No work is lost.**
5. On reconnect: `window.addEventListener('online', ...)` fires `flushQueue(supabase)` → all pending entries batch-upserted with `ignoreDuplicates: true` (ON CONFLICT DO NOTHING on the client-UUID primary key).  **No double-records.**

**Cold start (no connection, nothing cached):**
1. `useTopicContent` → `getCachedContent()` returns null (sessionStorage empty).
2. Supabase fetch throws/rejects; error classified as `'offline'`.
3. `NumeracyLoop` renders `t('track2.loop.offline')` = "You need a connection to start. Try again in a moment." with a reload button.  **Calm state, no crash.**

**Resume (page reload mid-concept):**
1. `getSessionPosition(topicId, userId)` from sessionStorage → returns saved `{conceptIdx, phase, itemIdx, conceptAttempts, ctAttempts}`.
2. State restored; child continues from exactly where they left off.
3. On mount, `flushQueue(supabase)` is called first — any queued answers from before the reload are flushed.

**Known Phase 1 follow-up items:**
- `writeMastery` / `writeChecktestResult` are direct Supabase writes (not queued).  Offline failure is swallowed; the DB row may be missing until the next successful attempt.  **Fix in Phase 1: queue mastery + checktest writes the same way as attempts.**
- `sessionStorage` is cleared on app/tab close.  Answer queue should move to `localStorage` so queued attempts survive a full app restart.  **Already in Phase 1 task list.**

## Exit criteria

- [x] Ladder validated against NIPUN/NCERT; all 15 topics have `grade_equivalent` and `outcome_ref` locked (`DATA_MODEL.md`).
- [x] Additive migration live: 8 tables, 3 enums, RLS policies covering all 5 roles on every table (`20260602000000_track2_numeracy.sql`).
- [x] 15-topic seed applied; stable UUIDs hard-coded for tests (`003_track2_numeracy_ladder.sql`).
- [x] One topic (Rank 4 — Addition w/o carrying) fully authored: 3 concepts, 20 items across all roles and types, placeholder audio wired (`004_track2_addition_no_carry.sql`).
- [x] Auto-checkers for MCQ, numeric, and step item types; mastery threshold and gap computation in one shared module (`numeracyChecker.ts`); 51 unit tests passing.
- [x] Self-teaching loop: worked example → guided (hint on wrong, never bare "try again") → independent set → mastery threshold → concept mastered → topic check-test → next topic unlock (`NumeracyLoop.tsx`).
- [x] Online-first reads/writes to Supabase; session-scoped content cache + answer queue with client-generated UUIDs; idempotent flush (`useTopicContent.ts`, `sessionCache.ts`, `answerQueue.ts`); 22 unit tests passing.
- [x] Resume (exact position restored from sessionStorage on reopen) and calm cold-start state implemented.
- [x] Entry placement: volunteer-run auto-checked assessment, `isTopicPassed` / `shouldStopEarly` / `computeDemonstratedLevel` algorithm, writes `numeracy_learner_profile` + baseline `numeracy_placement` (`EntryPlacement.tsx`); 35 unit tests passing.
- [x] Gap display: `placementGap` + `gapMessageKey` + `GapDisplay` component; encouraging framing per SPEC §3; both English and Hindi.
- [x] Build passes, 136 tests pass, zero TypeScript errors.
- [ ] Pilot feedback captured in `pilot-notes.md`.

**Total: 136 unit tests, 0 failures.  All code exit criteria met.  Pilot (human field work) is the one remaining item.**

When complete (pilot done and pilot-notes.md filled in), begin `phase-1.md`.
