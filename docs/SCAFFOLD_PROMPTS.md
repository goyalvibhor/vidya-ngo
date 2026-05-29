# SCAFFOLD_PROMPTS.md — Claude Code Session Prompts

A ready-to-use, ordered sequence of prompts for building this platform with Claude Code. Each prompt is one focused session: the agent reads context, builds one vertical slice, tests, builds, commits, and stops. Run them in order. Don't paste several at once — one session, one slice, then review before the next.

## Before you start

1. Unzip the repo, then in the folder run `git init`.
2. Create a Supabase project; copy the project URL and anon key.
3. Open the folder in Claude Code.
4. First message of any session can simply be: "Read CLAUDE.md and docs/README.md before doing anything." After that, the prompts below assume the agent has that context.

A good agent will, for each task, restate the slice (with offline + i18n implications), flag ambiguity, then build. If it doesn't restate, tell it to.

---

## Phase 0 — Foundation

### Session 1 — Scaffold the project
```
Read CLAUDE.md, docs/SPEC.md, and docs/ARCHITECTURE.md.
Then complete only the "Scaffold" section of docs/tasks/phase-0.md:
initialize Vite + React + TypeScript at the repo root using the layout in CLAUDE.md,
add Tailwind with the design tokens described (high-contrast, large tap targets, two font weights),
add PWA support (manifest + Workbox service worker precaching the app shell),
add react-i18next with en + a placeholder regional locale and a language switcher,
add Dexie with the on-device stores mirroring docs/DATA_MODEL.md (reference + activity + sync_queue),
and add the Supabase client reading URL/anon key from env (never commit secrets).
Restate the plan and flag any ambiguity before coding. When done, ensure `npm run build` passes, commit, and stop.
```

### Session 2 — Backend schema + RLS
```
Read docs/DATA_MODEL.md.
Complete the "Backend" section of docs/tasks/phase-0.md:
create the first Supabase migration in /supabase/migrations with all tables and enums from the SQL sketch,
add RLS policies for every table per the policy-intent section (a table without a policy is a bug),
create per-role test users, and add the TaRL seed data (Reading + Math subjects, levels, ranks).
Write at least one test per role proving scope (e.g. a volunteer cannot read another site's children).
Restate the plan first. Commit and stop when migrations apply cleanly and RLS tests pass.
```

### Session 3 — First content + learner loop + minimal sync
```
Read docs/SPEC.md section 3.1 and docs/ARCHITECTURE.md (offline + sync).
Complete the "First content + loop" section of docs/tasks/phase-0.md:
author one Reading level's worth of audio-first lessons as content + assets (placeholder audio is fine),
build the learner lesson loop for that one level (pick child -> see level -> complete lessons ->
write progress to Dexie -> queue sync), working fully offline after first load,
and a minimal sync engine that pushes queued progress to Supabase idempotently and marks synced_at.
All strings via i18n; no hardcoded colors. Restate first. Verify the loop runs with the network off, commit, stop.
```

### Session 4 — Validate Phase 0
```
Verify the app installs as a PWA and completes the lesson loop with the network disabled.
List anything broken in the offline path and fix it. Do not add new features.
Then write a short docs/pilot-notes.md template I can fill in during field testing.
Commit and stop.
```

Pause here and run a real pilot before Phase 1. Capture findings in docs/pilot-notes.md.

---

## Phase 1 — MVP

### Session 5 — Full sync engine + status
```
Read docs/ARCHITECTURE.md (sync) and docs/tasks/phase-1.md section 1.
Implement the full sync engine: ordered push, scoped pull, last-write-wins for activity data by client_ts,
server-wins for reference data, idempotent upserts keyed on client UUID.
Add a UI sync status indicator (synced / pending / offline) driven by the queue.
Write tests for: offline->online, dropped connection mid-push (no duplicates), reference refresh, last-write-wins.
Restate first, commit, stop.
```

### Session 6 — Reading content, all levels + bundles
```
Read docs/tasks/phase-1.md section 2 and docs/DATA_MODEL.md (TaRL seed).
Author Reading lessons for all five levels (Beginner -> Story), audio-first, in the pilot language.
Package each level as a versioned content bundle downloadable for offline use,
with background update that checks for a newer version when online without interrupting an active session.
Restate first, commit, stop.
```

### Session 7 — Full learner loop
```
Read docs/SPEC.md section 3.1 and docs/tasks/phase-1.md section 3.
Build the complete learner loop: fast shared-device profile switch (<3 taps, no child password),
show current Reading level from latest assessment/enrollment, serve the level's lesson sequence,
tap-to-hear audio on all text, record completion + score to Dexie and queue sync,
and simple rule-based within-level adaptivity (no ML).
Confirm it works offline. Restate first, test the adaptivity rule, commit, stop.
```

### Session 8 — Reading assessment
```
Read docs/SPEC.md section 3.2 and docs/tasks/phase-1.md section 4.
Build the ASER-style guided oral reading assessment the volunteer runs with a child:
progressively harder items, volunteer taps the highest level completed.
Write the placement to assessments (baseline/endline/periodic) and update the child's enrollment to that level.
Compute level movement (rank delta) as the gain metric. Fully offline; results queue and sync.
Restate first, test placement logic, commit, stop.
```

### Session 9 — Volunteer tools
```
Read docs/SPEC.md section 3.3 and docs/tasks/phase-1.md section 5.
Auto-group the site's children by current Reading level with manual override,
build today's session view with suggested activities per level,
and session creation + attendance (present/absent) per child, offline.
Scope everything to the volunteer's site(s) via RLS; add tests proving cross-site reads are blocked.
Restate first, commit, stop.
```

### Session 9.5 — Volunteer progress view ("Did this child improve?")
```
Read docs/SPEC_FEATURES.md section 3.7, then docs/SPEC.md sections 1 and 3.3, and the
Definition of Done in CLAUDE.md.

Build the volunteer progress view as one vertical slice. A volunteer opens a child's profile
(or taps "Progress" from the grouped session view) and sees a single plain-language progress
screen, per subject. Requirements:

- Headline in WORDS, not numbers: e.g. "Moved from Word to Paragraph" with an up-arrow icon,
  or "Still at Word level - keep practising" if no movement since the last assessment, or a
  down-arrow case if the level dropped. Derive previous level from the prior assessment row for
  that child+subject; current level from enrollments.
- A horizontal level ladder (Beginner -> Letter -> Word -> Paragraph -> Story for Reading; the
  Math ladder for Math) with the child's current position marked, using the app's existing
  color-coded level system. The position must be readable spatially without reading text.
- Recent activity as an icon + count (e.g. "12 lessons this week"), NOT a table, NOT a chart,
  NO percentages, NO axes.
- Tapping the headline plays it aloud via the existing audio/i18n setup, in the active language.

Data: read only from assessments, enrollments, and progress. Do NOT add new tables. Build the
screen as a reusable component, because the Phase 2 parent view (3.10) will render it read-only.

Constraints (all part of done):
- Works fully offline from the Dexie mirror; no network call to render.
- Every string via i18n; verify in both languages. No hardcoded colors - use Tailwind tokens.
- AA contrast and 48x48dp tap targets; do not rely on color alone (pair every color with an
  icon or position).
- RLS unchanged but verify scope: a volunteer sees only their site's children; reuse existing
  policies, add a test proving cross-site access is blocked for this screen's queries.
- Unit-test the level-movement derivation (up / same / down / first-assessment-only cases).

Restate the slice and flag any ambiguity before coding. When done: npm run build passes,
tests pass, the screen renders offline with a correct ladder position, commit, and stop.
Add a checked task line for 3.7 under the relevant section of docs/tasks/phase-1.md.
```

### Session 10 — Localization, accessibility, CI, release
```
Read docs/tasks/phase-1.md sections 6 and 7.
Do a localization pass (zero hardcoded strings; run core flows in both languages) and an accessibility pass
(AA contrast, 48x48dp targets, audio alternative for all text, no color-only cues).
Wire CI: typecheck + tests + build, deploy to Vercel/Netlify.
Fix what the passes surface; don't add new features. Restate first, commit, stop.
```

Pause and pilot at 1–3 sites. Capture baseline assessments and findings, then generate docs/tasks/phase-2.md.

---

## Reusable prompts (any time)

Fix/refactor without scope creep:
```
Stay within the current task. Don't add features or change the stack/data model.
If a change would touch auth, RLS scope, consent, payments, or child PII, stop and ask me first.
```

Review against the spec:
```
Review <feature/file> against docs/SPEC.md and the Definition of Done in CLAUDE.md.
List gaps in offline correctness, i18n, accessibility, RLS coverage, and tests. Then fix them.
```

Keep docs current:
```
We changed <decision>. Update the relevant file(s) in /docs and reflect any project-wide change in CLAUDE.md,
so the docs stay accurate as agent memory.
```

## Tips for driving the agent well

- One slice per session keeps reviews small for a solo maintainer.
- If the agent starts scaffolding many half-features, stop it and point back to the single current task.
- Make it restate the slice before coding — that's where wrong assumptions surface cheaply.
- Treat the /docs files as living memory: when reality diverges, update the doc in the same session.
