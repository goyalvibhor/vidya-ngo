# Phase 1 — Tasks (Track 2: Gap-Closing Numeracy)

**Goal:** Prove gap closure at 1–3 sites across a real span of the ladder.  All NIPUN-span topics (number sense → basic division — i.e. the full Grade 1–3 ladder) must have working content.  Children with class 1–5 gaps all have somewhere to start and a path to grade level.

Work top to bottom.  Each task is a single agent session.  Restate the slice, implement, test, build, commit, report.  Do not pull work from a later task without being asked.  This track is online-first — do NOT build a sync engine.

---

## Content authoring (author remaining ladder content)

Tasks below produce SQL seed files in `supabase/seed/` following the template in `004_track2_addition_no_carry.sql`.  For each topic: at least 1 worked example, ≥2 guided items, ≥4 independent items, and a topic check-test (≥4 items).  Every item needs `audio_url` wired (placeholders are fine; real audio comes later).  At least one language (Hindi or English) must be complete.

- [x] Author content for **ranks 1–3** (Grade 1: Number recognition, Counting to 99, Place value tens/ones) — seed file `005_track2_grade1_number_sense.sql`.
- [x] Author content for **ranks 5–7** (Grade 1: Subtraction without borrowing; Grade 2: Addition with carrying, Subtraction with borrowing) — seed file `006_track2_subtraction_and_carrying.sql`.
  - Rank 5 was missing from Phase 0; added here alongside Grade 2 operations.
- [x] Author content for **rank 8** (Grade 2: Place value hundreds/thousands) — seed file `007_track2_grade2_place_value.sql`.
- [x] Author content for **ranks 9–12** (Grade 3: Multiplication tables, 2-digit × 1-digit, Division, Fractions intro) — seed file `008_track2_grade3_operations.sql`.
- [ ] Commission or record real audio for all Grade 1–3 topics in Hindi (the primary pilot language).  Update `audio_url` fields; replace placeholder paths with real Supabase Storage URLs.

---

## App routing & navigation

The loop exists but is not wired into the app shell.  This section connects the Track 2 experience from end to end so a child can open the app and reach their current topic without a developer stepping through code.

- [ ] Wire app routing so that: (a) if the child has no `numeracy_learner_profile`, show `EntryPlacement`; (b) once placed, show the `NumeracyLoop` for their current topic (the lowest unmastered topic in rank order); (c) after a topic's check-test is passed, auto-advance to the next topic.
- [ ] Build a **topic-select / progress screen** for the child: shows their current level, gap, which topics are mastered (✓), which is current, and which are locked.  Audio-supported; large tap targets.
- [ ] Add a Track 2 entry point to the main `App.tsx` tab bar (or a separate route) so children on the parent's phone can reach their learning loop without touching the volunteer tools.

---

## Gap display & parent view

- [ ] Show the **current gap** inside the child's learning loop (header or between topics): "You're closing the gap — now at Grade X, target Grade Y."  Recomputes as topics are mastered.  Uses `demonstratedLevelGrade` + `computeGap` from `numeracyChecker.ts`.
- [ ] **Volunteer gap view**: a per-child row on the VolunteerView showing enrolled grade, demonstrated grade, baseline gap, and current gap (so the volunteer can track progress at a glance during check-ins).
- [ ] **Parent briefing screen**: shown at the end of onboarding, explains the gap concept and the ~1 hr/day goal in plain, audio-supported language.  No data stored on the parent; read from the child's placement + profile.

---

## Durability & quality

- [ ] **Move the answer queue from `sessionStorage` to `localStorage`** so queued attempts survive app close/reopen.  Update `answerQueue.ts`; update tests.  Keep content cache in `sessionStorage` (it's session-scoped by design).
- [ ] **Per-role RLS tests**: a test script (SQL or a small Node script against a test Supabase project) that proves: a volunteer can't read another site's child's attempts; a parent can read their own child but not others; a learner can read and write only their own rows.  Document results in `supabase/policies/rls_overview.md`.
- [ ] **Full i18n audit**: every new string added in Phase 0 and Phase 1 has a Hindi translation.  No untranslated keys in the browser console when language is set to Hindi.
- [ ] **Performance check on low-end Android**: run Lighthouse mobile audit.  JS bundle ≤ 550 kB gzip (currently ~162 kB — confirm it stays in budget after Phase 1 content).  Flag any > 500 ms render blocks.
- [ ] `npm run build` passes; `npm test` passes (136 tests + any new tests).  No TypeScript errors.

---

## Exit criteria

- [ ] All Grade 1–3 topics have seeded content (works example, guided, independent, check-test) and audio wired.
- [ ] A child can be placed via `EntryPlacement`, reach their topic, complete the full loop (worked example → guided → independent → mastery → check-test), and gap recomputes after check-test passes.
- [ ] Volunteer gap view shows per-child gap progress; parent briefing screen explains the program.
- [ ] Answer queue persists across app close/reopen (localStorage).
- [ ] Per-role RLS correctness verified.
- [ ] Full Hindi + English; audio for all Grade 1–3 items.
- [ ] Gap closure across at least a 2-grade span is demonstrable at 1–3 pilot sites.

When complete, create `phase-2.md` from the Phase 2 section of this folder's `ROADMAP.md`.
