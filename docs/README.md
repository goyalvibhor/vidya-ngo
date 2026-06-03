# Docs Index

Planning and reference docs for the Vidya education platform. These are written to be read by AI coding agents (Claude Code) as well as people. Start with the root `CLAUDE.md`.

## Reading order

1. **`GETTING_STARTED.md`** — start here: step-by-step execution guide from setup to deployed MVP.
2. **`PHASE0_TO_PHASE1.md`** — bridge: deploy Supabase, run the pilot, fill pilot-notes before Phase 1.
2. **`../CLAUDE.md`** — project memory; read first, every session. Mission, constraints, stack, rules.
3. **`SPEC.md`** — functional contract. What to build, for whom, with what rules.
3a. **`SPEC_FEATURES.md`** — extended specs (3.7–3.11) for post-pilot features.
4. **`ROADMAP.md`** — phased plan (Phase 0 → 4) and milestones.
5. **`ARCHITECTURE.md`** — system design, offline-first model, sync engine, security.
6. **`DATA_MODEL.md`** — entities, SQL sketch, RLS intent, TaRL seed data.
7. **`AGENT_WORKFLOW.md`** — how to drive AI agents and keep agent-written code coherent.
8. **`SCAFFOLD_PROMPTS.md`** — ordered, copy-paste Claude Code session prompts to actually build it.
9. **`tasks/`** — per-phase checklists (`phase-0.md`, `phase-1.md`, …); work the active phase only.

## Tracks

This project has multiple learner products under one mission:
- **Track 1 — Foundational FLN** (the docs listed above): out-of-school/pre-literate children, offline-first, volunteer-led.
- **Track 2 — Gap-Closing Numeracy** (`track2-gap-closing/`): class 1–5 government-school children behind grade level; online-first; NIPUN/NCERT-anchored. Start at `track2-gap-closing/README.md`.
- **Track 3 — Advanced Mastery** (future): deeper subject mastery past grade level; decisions captured in planning, own doc set to come.

## Conventions

- Docs are the agents' memory. When a decision changes, update the relevant doc and reflect project-wide changes in `CLAUDE.md`. Stale docs produce wrong code.
- Everything is offline-first, localized, accessible, and RLS-protected by default — see the Definition of Done in `CLAUDE.md`.
