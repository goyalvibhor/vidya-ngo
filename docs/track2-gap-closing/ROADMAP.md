# ROADMAP.md — Track 2: Gap-Closing Numeracy

Phased plan for the gap-closing numeracy track. Build phase by phase; each phase ends usable and testable. This track is sequenced **first** among the extensions (before Track 3 advanced). It inherits the root `CLAUDE.md` and the build conventions in the foundational `AGENT_WORKFLOW.md`. Online-first; no sync engine (see this folder's `ARCHITECTURE.md`).

## Relationship to the rest of the app

This shares the Supabase project, the users/sites/regions model, auth, i18n setup, and design system with the foundational track. Its tables are additive. Where the foundational app already provides something (auth, the shared UI kit, i18n scaffolding), reuse it rather than rebuilding.

## Phase 0 — Foundation & validation (Weeks 1–4)

Goal: prove the gap-closing loop and anchor the ladder to the real standard.

- Validate the **NIPUN/NCERT numeracy ladder**: confirm `grade_equivalent` and `outcome_ref` for each topic against the official NIPUN Bharat guidelines and NCERT class 4–5 learning outcomes. Lock the seed ladder in `DATA_MODEL.md`.
- Apply the additive migration (numeracy tables + RLS) to the shared Supabase project.
- Author one topic end-to-end as the content template: worked example + guided (with hints) + independent set + check-test, all audio-first in the pilot language.
- Build the self-teaching loop for that one topic (online-first + graceful-on-blip session cache + answer queue).
- Build the entry placement (auto-checked) that sets baseline level and baseline gap.
- Test with 5–10 real class 1–5 children with known gaps; capture findings.

Exit criteria: a volunteer can place a child (baseline gap computed), the child can complete one topic's self-teaching loop online with graceful-on-blip behavior, mastery + check-test gating work, and gap recomputes.

## Phase 1 — MVP (Months 2–4)

Goal: prove gap closure at 1–3 sites across a real span of the ladder.

- Author numeracy content across the **core ladder** (number sense → division, i.e. the foundational/NIPUN span) — enough levels that children with class 1–5 gaps all have appropriate content.
- Full self-teaching loop across all authored concepts; threshold + topic check-test progression throughout.
- Entry placement across the full authored ladder; baseline gap frozen per child.
- Gap display for the child and the volunteer (plain-language, encouraging).
- Hybrid onboarding flow: volunteer creates profile (with consent) + records enrolled grade + runs placement + parent briefing.
- Graceful-on-blip hardened: resume, idempotent queue flush, calm cold-start state.
- One language fully localized; audio for all authored items.

Exit criteria: across 1–3 sites, volunteers onboard children, children learn mostly solo at home, and measured **gap closure** (baseline vs current) is demonstrable for the cohort.

## Phase 2 — Expansion (Months 5–8)

Goal: broaden content, audiences, and management.

- Extend the ladder upward into **class 4–5 (NCERT)** topics: fractions, decimals, multi-step word problems.
- **Parent view** (first-class here): current level, gap, simple "how to help," progress — read-only, audio-supported.
- Second language.
- Admin panel additions: manage numeracy topics/concepts/items, upload audio, manage the ladder and outcome refs.
- Reassessment flow (periodic re-placement) and gap-closure trend over time.
- Basic privacy-respecting analytics on use against the ~1 hr/day goal.

Exit criteria: full class 1–5 numeracy ladder, parents engaged, admins manage content without touching the database, gap-closure trends visible.

## Phase 3 — Reporting & scale (Months 9–12)

Goal: impact reporting and multi-region scale.

- **Gap-closure impact report** (admin): baseline vs current gap by site/region; aggregate/anonymized for donors; per-child detail admin-only; small-group suppression.
- Feed the shared public impact dashboard with this track's gap-closure figures.
- Volunteer check-in tools: flag children whose use has dropped; re-engagement prompts to families.
- Multi-region / multi-language scaling.

Exit criteria: NGO staff can report gap-closure outcomes; the track runs across many sites/regions.

## Phase 4 — Future

Add **literacy** as a second gap-closing subject (mirrors this track's structure, anchored to NIPUN literacy Lakshyas + NCERT literacy outcomes). Then revisit the **advanced track (Track 3)** with its own doc set.

## Milestones

- [ ] M0: Ladder validated against NIPUN/NCERT; one topic loop works online + graceful-on-blip (end Phase 0)
- [ ] M1: Gap closure demonstrable across core ladder at 1–3 sites (end Phase 1)
- [ ] M2: Full class 1–5 ladder + parent view + admin content management (end Phase 2)
- [ ] M3: Gap-closure impact reporting + multi-region scale (end Phase 3)
