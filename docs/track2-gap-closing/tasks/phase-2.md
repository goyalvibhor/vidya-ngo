# Phase 2 — Tasks (Track 2: Gap-Closing Numeracy)

**Goal:** Broaden content to the full class 1–5 ladder, make parents first-class users, give admins a content management panel, and show gap-closure trends.

Work top to bottom.  Each task is a single agent session.  Restate the slice, implement, test, build, commit, report.  Do not pull work from a later task without being asked.  This track is online-first — do NOT build a sync engine.

---

## Content authoring (Grade 4–5 ladder extension)

Follows the same seed template as `004_track2_addition_no_carry.sql`.  For each topic: at least 1 worked example, ≥2 guided items, ≥4 independent items, and a topic check-test (≥4 items).  All arithmetic pre-verified in comments.

- [x] Author content for **rank 13** (Grade 4: Fractions — equivalent fractions and comparing fractions) — seed file `009_track2_grade4_fractions.sql`.
- [x] Author content for **rank 14** (Grade 5: Decimals intro — tenths, hundredths, read/write/compare decimals) — seed file `010_track2_grade5_decimals.sql`.
- [x] Author content for **rank 15** (Grade 5: Multi-step word problems — 2-step problems using +/−/×/÷) — seed file `011_track2_grade5_word_problems.sql`.
- [ ] Commission or record real audio for all Grade 4–5 topics in Hindi.  Update `audio_url` fields with real Supabase Storage URLs.

---

## Parent view (first-class)

The parent view is the primary goal of Phase 2 for engagement.  It must be accessible without signing in as a volunteer, readable on a shared phone in a few seconds, and audio-supported throughout.

- [ ] Build a **parent home screen** (`ParentView`) for a child: shows demonstrated grade, enrolled grade, current gap, number of topics mastered, and a "keep going — {{n}} topics to grade level" message.  Read-only; no data written.  Fetches directly from Supabase using `server_user_id`.
- [ ] Add a **"how to help at home"** section inside the parent view: 3–4 plain-language tips appropriate to the child's current demonstrated level (e.g. count objects, practise tables together).  Tips keyed by grade range, localised EN + HI, audio-supported.
- [ ] Add a **progress trend card**: shows baseline gap (at entry placement) vs current gap as a simple before/after display.  Encouraging framing.  No charts — text + icon only.
- [ ] Add a parent entry point to `App.tsx`: a fourth tab or a "For parents" button on the Numeracy tab that switches to `ParentView` for the active child.

---

## Reassessment flow

- [ ] Build a **volunteer-triggered reassessment**: reuses `EntryPlacement` with `kind = 'reassessment'` instead of `'entry'`.  Writes a new `numeracy_placements` row.  Shows delta vs baseline ("up {{n}} grade(s)" or "same level").  Add a "Reassess" button to `ChildProgressView` (volunteer detail view).
- [ ] Add **gap-closure trend** to `NumeracyGapSection` (volunteer view): shows the timeline of placements (entry + any reassessments) as a compact list — date, demonstrated level, gap at that point.  Uses `numeracy_placements` ordered by `taken_at`.

---

## Admin content management panel

The admin panel lets NGO staff add/edit content without touching the database directly.  Only users with `role = 'admin'` can access it.  Gate every route with an admin role check.

- [ ] Build an **admin topic list** (`AdminTopicsView`): lists all numeracy topics in rank order; shows name, grade, outcome ref, and item count per topic; links to topic detail.
- [ ] Build an **admin topic/concept editor**: admins can edit a topic's name and outcome ref; can add/edit/delete concepts within a topic.  Uses Supabase upsert.  No drag-and-drop for item reordering — use rank field.
- [ ] Build an **admin item editor**: admins can add/edit/delete numeracy items within a concept.  Shows the JSON answer field as structured form inputs (MCQ: options + correct index; numeric: value + optional hint; step: add/remove steps).  Preview pane shows how the item will appear to the learner.
- [ ] Build an **audio upload flow** for admins: select an item, upload an MP3 to Supabase Storage at `/audio/{lang}/{topic-slug}/{filename}.mp3`, write the returned URL back to `numeracy_items.audio_url`.  Accept MP3 only; max 2 MB.

---

## Analytics (privacy-respecting)

- [ ] Instrument **topic completion events** in `NumeracyLoop`: on check-test pass, write a `numeracy_events` row (user_id, topic_id, event_type = 'topic_complete', duration_ms, taken_at).  Add the `numeracy_events` table via a new additive migration with RLS (same role matrix as `numeracy_attempts`).
- [ ] Build an **admin usage dashboard** (`AdminUsageView`): shows per-site aggregate stats — number of children placed, avg gap at baseline, avg current gap, total topics completed this week.  No individual learner data visible; all aggregates.  Supabase query with GROUP BY site_id.

---

## Quality

- [ ] **Full i18n audit**: every new string added in Phase 2 has a Hindi translation.  No untranslated keys.
- [ ] **Performance check**: JS bundle gzip ≤ 550 kB after Phase 2 additions.  Lazy-load the admin panel with `React.lazy` if the bundle exceeds 500 kB gzip.
- [ ] `npm run build` passes; `npm test` passes; no TypeScript errors.

---

## Exit criteria

- [ ] Full class 1–5 ladder seeded: ranks 1–15 all have worked-example → guided → independent → check-test content in English (Hindi audio deferred to audio sprint).
- [ ] `ParentView` shows a child's level, gap, tips, and trend; accessible from the Numeracy tab without volunteer tools.
- [ ] Reassessment flow lets the volunteer run a new placement and see gap-closure delta.
- [ ] Admin panel lets NGO staff add topics/items and upload audio without touching the database.
- [ ] `numeracy_events` table tracks topic completions; admin usage dashboard shows aggregate stats per site.
- [ ] All i18n keys translated; build and tests pass.

When complete, create `phase-3.md` from the Phase 3 section of this folder's `ROADMAP.md`.
