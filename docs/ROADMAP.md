# ROADMAP.md — Phased Build Plan

Build strictly phase by phase. Each phase ends with something usable and testable. Do not pull later-phase work forward unless explicitly asked. Detailed, checkable tasks for the active phase live in `/docs/tasks/`.

## Guiding principle for an AI-agent build

Because most implementation is done by AI agents, each phase is scoped so a single agent session can own a coherent slice (one feature, its tests, its RLS policy). Keep the loop tight: spec → implement one slice → test → build → commit → next slice.

---

## Phase 0 — Foundation & validation (Weeks 1–4)

Goal: prove the concept and stand up the skeleton.

- Choose one community partner and one regional language for the pilot.
- Finalize the TaRL level framework for Reading (and a draft for Math) — see `DATA_MODEL.md`.
- Scaffold the repo: Vite + React + TS + Tailwind + PWA service worker + Dexie + i18n + Supabase client.
- Stand up Supabase project; create initial schema + RLS from `DATA_MODEL.md`.
- Author a small content set: one Reading level's worth of lessons (audio-first).
- Build a clickable prototype of the learner lesson loop (can be rough).
- Test with 5–10 real children/volunteers; capture findings.

Exit criteria: app installs as a PWA, runs offline with one level of content, schema + RLS deployed, pilot feedback documented.

## Phase 1 — MVP (Months 2–4)

Goal: prove learning gains at 1–3 sites with the core loop.

- Learner: full lesson loop for **Reading**, all levels, offline, audio-first, completion + scoring.
- Assessment: ASER-style reading assessment → writes placement level → assigns group.
- Volunteer: attendance, auto-grouping by level, today's session view.
- Sync engine: robust Dexie → Supabase sync with conflict handling (last-write-wins per `ARCHITECTURE.md`).
- One language fully localized.
- No donations, no parent app, no public site yet.

Exit criteria: a volunteer can assess a child, place them, run sessions, and the child can complete offline reading lessons that sync — across 1–3 real sites.

## Phase 2 — Core expansion (Months 5–8)

Goal: broaden subjects, audiences, and management.

- Add **Math** content and assessment.
- Add a **second language**.
- Parent view (read-only progress + home activities).
- Volunteer training mini-LMS.
- Admin web panel: content/level/user/site management, media upload.
- Hardened sync at higher data volumes; basic privacy-respecting analytics.

Exit criteria: two subjects, two languages, parents can see progress, admins manage everything without touching the database directly.

## Phase 3 — Engagement & scale (Months 9–12)

Goal: public presence, fundraising, reporting, multi-region scale.

- Public marketing site + Stories of Change + partner logos.
- Donation flow (Razorpay/Stripe) with explicit consent.
- Impact dashboard from aggregate anonymized data.
- Role-based admin reporting (learning gains, attendance, reach).
- Multi-region / multi-language scaling; sync hardening at scale.

Exit criteria: donors can give, partners see impact, NGO staff report on outcomes, platform runs across many sites/regions.

## Phase 4 — Future (Year 2+)

Youth skilling, secondary curriculum, government-partnership reporting, deeper donor CRM. Re-spec before starting.

---

## Milestone checklist (high level)

- [ ] M0: Skeleton installs offline, schema + RLS live (end Phase 0)
- [ ] M1: Reading loop + assessment + sync at pilot sites (end Phase 1)
- [ ] M2: Math + 2nd language + parent + admin (end Phase 2)
- [ ] M3: Public site + donations + impact dashboard (end Phase 3)
