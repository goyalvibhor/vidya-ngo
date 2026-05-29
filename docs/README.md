# Docs Index

Planning and reference docs for the Vidya education platform. These are written to be read by AI coding agents (Claude Code) as well as people. Start with the root `CLAUDE.md`.

## Reading order

1. **`../CLAUDE.md`** — project memory; read first, every session. Mission, constraints, stack, rules.
2. **`SPEC.md`** — functional contract. What to build, for whom, with what rules.
3. **`ROADMAP.md`** — phased plan (Phase 0 → 4) and milestones.
4. **`ARCHITECTURE.md`** — system design, offline-first model, sync engine, security.
5. **`DATA_MODEL.md`** — entities, SQL sketch, RLS intent, TaRL seed data.
6. **`AGENT_WORKFLOW.md`** — how to drive AI agents and keep agent-written code coherent.
7. **`SCAFFOLD_PROMPTS.md`** — ordered, copy-paste Claude Code session prompts to actually build it.
8. **`tasks/`** — per-phase checklists (`phase-0.md`, `phase-1.md`, …); work the active phase only.

## Conventions

- Docs are the agents' memory. When a decision changes, update the relevant doc and reflect project-wide changes in `CLAUDE.md`. Stale docs produce wrong code.
- Everything is offline-first, localized, accessible, and RLS-protected by default — see the Definition of Done in `CLAUDE.md`.
