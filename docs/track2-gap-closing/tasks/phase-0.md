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

- [ ] Build the volunteer-run entry placement (auto-checked) that finds the child's demonstrated level and writes a baseline `numeracy_placement`.
- [ ] Record the child's `enrolled_grade` in `numeracy_learner_profile` (at onboarding, with guardian consent set first).
- [ ] Compute and display baseline gap = enrolled_grade − demonstrated_level_grade, in plain encouraging language. Recompute current gap as concepts/topics are mastered. Unit-test the gap logic.

## Validate

- [ ] Confirm the loop runs online and survives a mid-session connection blip without losing work.
- [ ] Pilot with 5–10 real class 1–5 children with known gaps; record findings in this folder's `pilot-notes.md` (copy the foundational template and adapt for gap closure).

## Exit criteria

- [ ] Ladder validated against NIPUN/NCERT; additive migration + RLS live; one topic's self-teaching loop works online with graceful-on-blip; entry placement sets baseline gap; mastery + check-test gating work; gap recomputes; pilot feedback captured.

When complete, create `phase-1.md` from the Phase 1 section of this folder's `ROADMAP.md` and continue.
