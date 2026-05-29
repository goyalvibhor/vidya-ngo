# Phase 1 — Tasks (MVP)

Goal: prove learning gains at 1–3 real sites with the core loop — a volunteer can assess a child, place them at a level, run sessions, and the child completes offline Reading lessons that sync.

Work top to bottom. Each task is a single agent session: restate the slice, implement one vertical slice, test, build, commit, report. Check the box per the Definition of Done in `CLAUDE.md`. Do not start a task until the ones it depends on are done.

## Prerequisite

- [ ] Phase 0 exit criteria met (skeleton installs offline, schema + RLS live, one Reading level of content exists, minimal sync works). If not, finish `phase-0.md` first.

## 1. Harden the data + sync foundation

- [ ] Expand the Dexie schema to cover all activity stores needed this phase: `assessments`, `enrollments`, `progress`, `sessions`, `attendance`, plus the `sync_queue`. Mirror `DATA_MODEL.md`.
- [ ] Build the full sync engine per `ARCHITECTURE.md`: ordered push, scoped pull, last-write-wins for activity data, server-wins for reference data, idempotent upserts keyed on client UUID.
- [ ] Write sync tests: offline→online transition, dropped connection mid-push (no duplicates), reference-data refresh, last-write-wins by `client_ts`.
- [ ] Add a sync status indicator in the UI (synced / pending / offline) that reads the queue.

## 2. Reading content — all levels

- [ ] Author Reading lessons for all five levels (Beginner → Letter → Word → Paragraph → Story), audio-first, in the pilot language. Real audio where possible.
- [ ] Package each level as a versioned content bundle the device can download for offline use.
- [ ] Implement background bundle update (checks for newer version when online, updates without interrupting an active session).

## 3. Learner lesson loop (full)

- [ ] Fast child-profile switch for shared devices (< 3 taps, no child password).
- [ ] Show the child's current Reading level (from their latest assessment/enrollment).
- [ ] Serve the lesson sequence for that level; tapping any text plays its audio.
- [ ] Record completion + score to Dexie, queue for sync.
- [ ] Simple rule-based adaptivity within a level (surface easier/harder items from recent scores). No ML.
- [ ] Verify the entire loop works with the network off.

## 4. Reading assessment (ASER-style)

- [ ] Build the guided oral reading assessment the volunteer runs with a child: progressively harder items; volunteer taps the highest level the child completes.
- [ ] Write the placement result to `assessments` (kind = baseline/endline/periodic) and update the child's `enrollments` to that level.
- [ ] Support baseline and endline; compute level movement (rank delta) as the headline gain metric.
- [ ] Fully offline; results queue and sync. Test placement logic.

## 5. Volunteer tools

- [ ] Auto-group the site's children by current Reading level; allow manual override.
- [ ] Today's session view: the volunteer sees their group(s) and suggested activities per level.
- [ ] Create a `session` and mark `attendance` (present/absent) per child, offline.
- [ ] Scope everything to the volunteer's site(s) via RLS; add per-role tests proving a volunteer cannot read another site's children.

## 5.5 Volunteer progress view — feature 3.7 (see SPEC_FEATURES.md)

- [ ] Build a reusable per-child, per-subject progress screen: plain-language headline (up/same/down), level ladder with current position marked, recent-activity icon + count. No charts, numbers, or percentages.
- [ ] Derive previous level from the prior assessment row; current from enrollments. Read-only from assessments/enrollments/progress; no new tables.
- [ ] Headline is audio-playable and localized; color-coded levels never rely on color alone.
- [ ] Works fully offline; unit-test the up/same/down/first-assessment cases; add a cross-site RLS test for this screen's queries.

## 6. Localization + accessibility pass

- [ ] Confirm zero hardcoded user-facing strings; run all core flows in both `en` and the pilot language.
- [ ] Accessibility check: AA contrast, 48×48dp tap targets, audio alternative for all text, no color-only cues.

## 7. Pilot release

- [ ] Wire CI: typecheck + tests + build, deploy to Vercel/Netlify.
- [ ] Deploy to 1–3 real sites; onboard volunteers.
- [ ] Capture baseline assessments for the cohort; record findings in `/docs/pilot-notes.md`.

## Exit criteria

- [ ] A volunteer can assess → place → group → run sessions; children complete offline Reading lessons that sync reliably; baseline data captured across 1–3 sites.

When complete, create `/docs/tasks/phase-2.md` from the Phase 2 section of `ROADMAP.md` and continue.
