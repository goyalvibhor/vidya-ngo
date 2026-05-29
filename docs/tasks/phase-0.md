# Phase 0 — Tasks (Foundation & Validation)

Work top to bottom. Each task is a single agent session: implement, test, build, commit, report. Check the box when done per the Definition of Done in `CLAUDE.md`.

## Scaffold

- [ ] Initialize Vite + React + TypeScript project at repo root with the layout in `CLAUDE.md`.
- [ ] Add Tailwind CSS; define initial design tokens (high-contrast palette, large tap-target spacing scale, two font weights) in `tailwind.config`.
- [ ] Add PWA support: web manifest (installable, portrait, icons) + Workbox service worker precaching the app shell.
- [ ] Add `react-i18next`; create `en` and one regional locale file; wire a language switcher. No hardcoded strings anywhere.
- [ ] Add Dexie; define the on-device schema mirroring `DATA_MODEL.md` (reference + activity stores + `sync_queue`).
- [ ] Add the Supabase client (anon key via env; never commit secrets).

## Backend

- [ ] Create the Supabase project and the first migration from `DATA_MODEL.md` (tables + enums).
- [ ] Add RLS policies for every table per the policy-intent section; add per-role test users.
- [ ] Seed TaRL data: Reading and Math subjects with their levels and ranks (see `DATA_MODEL.md` seed tables).

## First content + loop

- [ ] Author one Reading level's worth of lessons as content + assets (audio-first; placeholder audio is fine for the prototype).
- [ ] Build the learner lesson loop for that one level: pick child → see level → complete lessons → record progress to Dexie → queue sync. Must run offline after first load.
- [ ] Implement a minimal sync engine: push queued progress to Supabase idempotently; mark `synced_at`.

## Validate

- [ ] Verify the app installs as a PWA and completes the lesson loop with the network off.
- [ ] Pilot with 5–10 real children/volunteers; write findings to `/docs/pilot-notes.md`.

## Exit criteria

- [ ] App installs offline, runs one level of content, schema + RLS deployed, pilot feedback captured.

When Phase 0 is complete, create `/docs/tasks/phase-1.md` from the Phase 1 section of `ROADMAP.md` and continue.
