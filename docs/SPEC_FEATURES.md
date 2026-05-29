# SPEC_FEATURES.md — Feature Specifications (Extension)

These are detailed specs for five features added after the Phase 0 pilot. They extend `SPEC.md` and follow the same rules: every feature is offline-first, fully localized, accessible on low-end small screens, RLS-protected where it touches data, and respects minimal-child-data + guardian consent. Read `SPEC.md`, `ARCHITECTURE.md`, and `DATA_MODEL.md` before implementing any of these.

Each spec states: the problem, the user and trigger, behaviour, data, offline handling, privacy/security, acceptance criteria, and suggested phase. Build them as vertical slices per `AGENT_WORKFLOW.md` — do not start until the listed dependencies exist.

Numbering continues `SPEC.md`'s section 3 (features), as 3.7–3.11.

---

## 3.7 Volunteer progress view ("Did this child improve?")

**Problem.** In the pilot, the volunteer Rajan said he wants to know one thing — did this child improve — not raw data. Progress information exists but isn't surfaced in language a field volunteer reads at a glance.

**User & trigger.** A volunteer opens a child's profile, or taps "Progress" from the grouped session view.

**Behaviour.**
- Show a single, plain-language progress screen per child, per subject.
- Headline line in words, not numbers: e.g. "Moved from Word to Paragraph" with an up-arrow icon; or "Still at Word level — keep practising" if no movement since last assessment.
- Show the current level, the previous level, and the date of the change. Use the color-coded level system already defined for the app.
- Show a simple horizontal level ladder (Beginner → Story) with the child's current position marked, so a non-literate volunteer reads position spatially, not textually.
- Show recent activity as a count with icons (e.g. "12 lessons this week"), not a table.
- Audio support: tapping the headline plays it aloud in the active language.
- No charts with axes, no percentages, no jargon. Direction and level only.

**Data.** Reads from `assessments` (level changes over time), `enrollments` (current level), and `progress` (recent activity count). No new tables. Derive "previous level" from the prior assessment row for that child/subject.

**Offline.** Fully offline from the device's Dexie mirror. No network needed to view.

**Privacy/security.** Scoped by RLS to the volunteer's site(s) and to a parent for their own child (the parent view in 3.10 reuses this component read-only). A volunteer never sees another site's children.

**Acceptance criteria.**
- A volunteer can tell, in under 5 seconds and without reading a number, whether a child moved up, stayed, or moved down since the last assessment.
- Works offline; renders the level ladder with the correct position.
- Headline is localized and audio-playable.
- The same component renders read-only in the parent view.

**Phase.** Phase 1 (small, high-value, directly from pilot feedback). Depends on: assessments + enrollments + progress existing.

---

## 3.8 Remote content updates (over-the-air content, no app release)

**Problem.** The pilot surfaced content fixes (a formal word children didn't understand, a non-local image). Today, fixing content would require an app release. Content must be updatable independently of code.

**User & trigger.** An admin edits or replaces a lesson, asset, or audio file in the admin panel and publishes. Devices pick up the change on their next sync — no reinstall, no app-store update.

**Behaviour.**
- Lessons and content assets are versioned. Each level's content bundle carries a `version` (incrementing integer or content hash).
- On sync (or app open while online), the device compares its cached bundle version against the server's. If the server is newer, it downloads the delta in the background.
- Updates apply without interrupting an active session: a child mid-lesson finishes on the old version; the new version takes effect next time that level is opened.
- An admin "publish" is explicit — drafts are not pushed. Publishing sets the bundle live and bumps the version.
- The device shows a quiet, non-blocking indicator when content has updated ("New lessons added").
- Graceful failure: if a download is interrupted, the device keeps the last good bundle and retries later. Never leave a half-updated, broken bundle.

**Data.** Add a `version` (and optional `published_at`) to the content-bundle concept (per level). `lessons` and `content_assets` already exist; the bundle is the packaging layer described in `ARCHITECTURE.md`. Reference data remains server-owned and server-wins on conflict.

**Offline.** The whole point: devices operate on cached bundles offline and only update when connectivity allows. An offline device keeps working on its current content indefinitely.

**Privacy/security.** Content is non-personal reference data — readable by authenticated app users, writable by admin only (RLS). No child data involved. Media served from Supabase Storage / CDN.

**Acceptance criteria.**
- An admin can fix the "varnamala→akshar" audio or swap the bus image, publish, and a field device receives it on next sync without reinstalling.
- A mid-lesson child is never interrupted by an update.
- An interrupted download never corrupts the working bundle.
- An offline device continues on its current bundle with no errors.

**Phase.** Phase 2 (needs the admin panel from 3.5). Depends on: content bundles + admin content management.

---

## 3.9 Spaced-repetition review deck

**Problem.** Lessons are one-time exposure. Retention is the actual learning goal, and the headline success metric is level movement between baseline and endline. Resurfacing struggled items at increasing intervals is the cheapest known multiplier on retention.

**User & trigger.** A learner opens their lessons; the app offers a short "review" set before or alongside new lessons when items are due.

**Behaviour.**
- Track per-item difficulty for each child: items answered wrong, slowly, or needing retries are flagged for review.
- Schedule reviews at increasing intervals (a simple, well-known schedule: e.g. 1 day, 3 days, 7 days, 16 days; advance the interval on a correct review, reset/shorten on an incorrect one). Use a simple rule-based scheduler — no ML, consistent with the Phase 1–2 adaptivity rule.
- Keep review sets short (3–7 items) to fit a child's attention and shared-device time.
- Reviews use the same activity UI as lessons; audio-first; no separate complex interface.
- A "due" item count drives whether a review is offered; if nothing is due, go straight to new content.
- Mix review with new learning so a child isn't only ever reviewing.

**Data.** Add a `review_schedule` concept keyed on (child, item/lesson): `next_due` date, `interval_index`, `last_result`. This can be a new Dexie store + a `review_items` table (UUID PK, client-generated, synced like other activity data). Derive items from `progress` outcomes.

**Offline.** Fully offline. The scheduler runs on-device against the local store; due-date math needs only the device clock. Review results queue and sync like `progress`.

**Privacy/security.** Same scope as `progress` — RLS by child/site/guardian. No new personal data beyond learning performance.

**Acceptance criteria.**
- An item a child got wrong reappears for review on a later day, not the same session.
- Correct reviews lengthen the interval; incorrect ones shorten it.
- Review sets are capped (3–7 items) and audio-first.
- The scheduler is deterministic and unit-tested; it works fully offline using the device clock.
- Reviews and new lessons are interleaved, not all-or-nothing.

**Phase.** Phase 2 (first real learning-outcome multiplier). Depends on: full learner loop + progress + sync.

---

## 3.10 Parent progress view + WhatsApp progress nudge

**Problem.** A pilot mother asked "can I see this on my own phone?" A separate parent app is heavy and low-adoption in this context; WhatsApp has near-universal reach and reliability. Parents want to know their child is progressing and what to do at home.

**User & trigger.** Two parts. (a) In-app read-only parent view (reuses 3.7's component). (b) An opt-in weekly WhatsApp message summarizing progress + one home activity.

**Behaviour — in-app parent view.**
- Read-only. A parent sees only their own child(ren): current level per subject, the plain-language progress headline (reuse 3.7), and a short list of suggested home activities matched to the child's level, audio-supported.
- No editing of any record. Plain language: level names carry a one-line age-context note a pilot mother asked for (e.g. "Many children this age are at this level") — phrased to encourage, never to shame.

**Behaviour — WhatsApp nudge.**
- Opt-in only, with explicit guardian consent captured (separate from the data-storage consent; a parent must agree to receive messages and provide the number themselves).
- Weekly message: child's first name, current level / any level movement, lesson count, and one suggested home activity in the family's language.
- Sending is triggered server-side on a weekly schedule for opted-in guardians. Messages are templated and localized.
- A clear opt-out in every message and in the app. Never message a number that wasn't explicitly provided and consented for this purpose.

**Data.** Parent view reuses existing tables via the guardian relationship (`users.guardian_id`). WhatsApp requires storing a guardian phone number + a `messaging_consent` flag + `messaging_opt_out` — this is new personal data and must be minimized, encrypted at rest where possible, and never exposed to other roles. Use a WhatsApp Business API provider; keep the provider key server-side only (never in the client bundle).

**Offline.** The in-app parent view works offline from the mirror. The WhatsApp nudge is inherently a server-side online process — it is not a field-device feature and must not block any offline flow.

**Privacy/security.**
- Storing a phone number is the most sensitive addition in the project so far. Gate it behind explicit, separate messaging consent. Default off.
- RLS: a guardian sees only their own children; phone numbers readable only by the owning guardian and admin; never by volunteers or other parents.
- The messaging provider credential is a server secret — never shipped to the client. Outbound messages go through a server-side function/scheduled job, not the PWA.
- Honor opt-out immediately and verifiably.

**Acceptance criteria.**
- A parent sees only their own child(ren), read-only, offline, with localized plain-language progress and level-appropriate home activities.
- WhatsApp is strictly opt-in; no message is ever sent without a separately consented, parent-provided number.
- Every message is localized and contains a working opt-out; opt-out stops messages.
- No provider key exists anywhere in the client bundle.
- Phone numbers are invisible to volunteers and other parents (RLS-proven with tests).

**Phase.** In-app parent view: Phase 2. WhatsApp nudge: Phase 3 (it introduces new PII and a third-party provider — treat as a guarded, opt-in addition). Depends on: 3.7 progress component, guardian relationship, server-side scheduling.

---

## 3.11 Auto-generated impact report

**Problem.** Donors, partners, and funders want a baseline-vs-endline learning-gain summary by site and region. The data already exists; producing the report by hand is slow and error-prone. This is the artifact that drives fundraising.

**User & trigger.** An admin selects a date range, optionally a region/site, and taps "Generate report."

**Behaviour.**
- Produce a clear summary of measured learning gains: for the selected cohort and period, how many children moved up how many levels, per subject, with baseline→endline comparison.
- Break down by region and site (the geographic rollups the data model already supports).
- Include reach figures: children reached, active volunteers, sites, regions, attendance/session counts, offline-usage share.
- Output is shareable: an on-screen dashboard plus an export (PDF or printable view) suitable for a donor deck. Phase 3 may feed the public impact dashboard from the same aggregation.
- Aggregate and anonymized only — no individual child is identifiable in any donor-facing output.
- Honest reporting: show children who did not move as well as those who did; never inflate. The report reflects reality, including where the program needs work.

**Data.** Read-only aggregation over `assessments` (baseline vs endline level deltas), `enrollments`, `progress`, `attendance`, `sessions`, `sites`, `regions`. No new tables; an aggregation/query layer (a Postgres view or server-side function) computes the rollups. Define "baseline" as a child's first assessment in range and "endline" as their latest.

**Offline.** This is an admin/online reporting feature, not a field-device feature. It must not affect offline flows. Admin panel is web, assumed connected.

**Privacy/security.**
- Donor/public-facing outputs use aggregate, anonymized data only — enforced, not just intended.
- Full per-child detail is admin-only via RLS. Donor role sees aggregates only (consistent with `SPEC.md` section 2).
- No child names, no site-level detail small enough to re-identify an individual (suppress or aggregate groups below a small threshold).

**Acceptance criteria.**
- An admin generates, in one action, a baseline→endline learning-gain summary by site and region for a chosen period.
- Output is exportable/printable for a donor deck and contains no individually identifiable child data.
- Figures reconcile with the underlying records (tested against known fixtures).
- Small groups are suppressed/aggregated to prevent re-identification.
- The same aggregation can feed the Phase 3 public impact dashboard.

**Phase.** Phase 3 (needs admin panel + endline data from at least one full baseline→endline cycle). Depends on: admin panel, assessments with both baseline and endline rows, geographic data.

---

## Build order recommendation

Given the pilot, sequence these as:

1. **3.7 Volunteer progress view** — Phase 1, smallest, directly requested, unblocks the parent view later.
2. **3.9 Spaced repetition** — Phase 2, biggest learning-outcome lever.
3. **3.8 Remote content updates** — Phase 2, unblocks fast content iteration the pilot showed you need.
4. **3.10 Parent view (in-app)** — Phase 2; **WhatsApp nudge** deferred to Phase 3 with its PII guardrails.
5. **3.11 Auto-generated impact report** — Phase 3, once endline data exists.

When you build each, add its tasks to the matching `docs/tasks/phase-N.md` and write a session prompt in the style of `SCAFFOLD_PROMPTS.md`. Each must meet the Definition of Done in `CLAUDE.md` before it's considered complete.
