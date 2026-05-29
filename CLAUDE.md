# CLAUDE.md

This file is read automatically by Claude Code at the start of every session. It is the single source of truth for how this project is built. Read it fully before writing any code. When something here conflicts with a request, surface the conflict rather than silently diverging.

## What we are building

An education platform for an NGO, modeled on Pratham (https://www.pratham.org/). Mission: "Every child in school and learning well." The platform delivers foundational literacy and numeracy (FLN) to underserved children, gives local volunteers simple teaching tools, and gives donors/partners transparent impact reporting.

The pedagogy is non-negotiable and shapes the data model: **Teaching at the Right Level (TaRL)**. Children are grouped by their current *learning level*, not by age or grade. Every learning and assessment feature must respect this.

Working name of the project: **Vidya** (placeholder — easy to rename later).

## Who uses it

- **Learners** (children 3–16): consume lessons, play learning games.
- **Volunteers / teachers**: run sessions, assess levels, group children, track progress.
- **Parents / guardians**: view their child's progress, get home activities.
- **Admins / NGO staff**: manage content, users, sites, reporting.
- **Donors / partners**: public site, donation flow, impact dashboard.

## Operating constraints (these drive almost every technical decision)

1. **Offline-first.** Field sites have intermittent or no connectivity. The learner and volunteer experience must work fully offline and sync when a connection returns. Treat the network as an enhancement, never a requirement.
2. **Low-end Android.** Assume cheap shared devices, small screens, limited storage, slow CPUs. Keep bundles small, media compressed, animations cheap.
3. **Low literacy / first-time smartphone users.** Audio-first, icon-driven, minimal text. Large tap targets. Works in bright outdoor light (high contrast).
4. **Multilingual from day one.** Never hardcode user-facing strings. All copy goes through i18n.
5. **Minimal child data.** Collect the least personal data possible. No sensitive fields on children. Guardian consent is required before a child profile is created. Privacy is a feature, not an afterthought.
6. **Shared devices.** One device, many children. Profile switching must be fast and not assume one-device-one-user.

## Tech stack (decided — do not swap without asking)

- **Frontend:** React + TypeScript + Vite, built as an installable **PWA**.
- **Offline shell:** Service worker via **Workbox** (precache app shell + runtime-cache media).
- **Local data:** **Dexie.js** over IndexedDB. This is the source of truth on-device; the server is the sync target.
- **Styling:** **Tailwind CSS**. Design tokens in `tailwind.config` — never hardcode hex values in components.
- **i18n:** **react-i18next**. English + one regional language to start.
- **Backend:** **Supabase** (Postgres + Auth + Storage + auto REST/Realtime). Row-Level Security (RLS) enforces all role-based access. Do not write a custom server in Phase 1.
- **Hosting:** Vercel or Netlify, CI/CD from GitHub.
- **Payments (Phase 3 only):** Razorpay (India-first) or Stripe.
- **Analytics:** PostHog or Plausible — privacy-respecting only.
- **Optional later:** Capacitor to wrap the same PWA into a Play Store APK. No rewrite.

Rationale: the team is 1–2 developers building primarily with AI agents. The stack minimizes custom backend work (Supabase) and gets offline + installable behavior from standard PWA tooling, so agent effort goes into product logic, not plumbing.

## Repository layout (target)

```
/                      Root config, this file
/src
  /app                 App shell, routing, providers
  /features            Feature-sliced modules (learner, volunteer, parent, admin)
  /db                  Dexie schema, sync engine, migrations
  /i18n                Locale files + setup
  /ui                  Shared presentational components (design system)
  /lib                 Pure helpers (no React, no IO)
/supabase
  /migrations          SQL migrations (the server schema)
  /policies            RLS policies, documented
/docs                  All planning docs (see /docs/README.md)
/tests
```

## How to work in this repo (rules for the agent)

- **Read `/docs/SPEC.md` before implementing any feature.** It is the functional contract.
- **Work phase by phase.** `/docs/ROADMAP.md` defines phases; `/docs/tasks/` holds the task list for the current phase. Do not pull work forward from a later phase without being asked.
- **One feature slice at a time.** Implement, write tests, verify it builds, then move on. Do not scaffold ten half-features.
- **Offline correctness is part of "done."** A feature that only works online is not done. Every write goes to Dexie first and is queued for sync.
- **No user-facing string outside i18n.** If you catch yourself typing English in JSX, route it through `t()`.
- **No hardcoded colors, spacing, or font sizes.** Use Tailwind tokens.
- **RLS is mandatory.** Every new table gets a policy in the same PR. A table with no policy is a bug.
- **Keep PRs small and reviewable.** A solo maintainer reviews these — optimize for that.
- **Ask before:** changing the stack, adding a heavy dependency, changing the data model, or touching auth/permissions/payment flows.
- **Never** store child PII beyond what `SPEC.md` allows, put secrets in the client bundle, or bypass guardian consent.

## Definition of done (per feature)

1. Works offline; writes queue and sync correctly.
2. All strings localized; tested in both languages.
3. Usable on a small low-end screen with large tap targets.
4. Has an RLS policy if it touches a new table.
5. Has tests for the core logic (sync, level placement, scoring).
6. `npm run build` passes; no type errors.

## Where to look

- Functional spec: `/docs/SPEC.md`
- Phased plan: `/docs/ROADMAP.md`
- Data model: `/docs/DATA_MODEL.md`
- Architecture & offline sync: `/docs/ARCHITECTURE.md`
- Current task list: `/docs/tasks/`
- Agent collaboration conventions: `/docs/AGENT_WORKFLOW.md`
