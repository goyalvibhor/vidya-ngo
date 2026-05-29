# AGENT_WORKFLOW.md — Building with AI Agents (Claude Code)

This project is built primarily by AI coding agents. This file defines how to drive them effectively and what conventions keep the codebase coherent when most code is agent-written.

## The core loop

For every task, the agent should:

1. **Read context first.** `CLAUDE.md` → `SPEC.md` (the relevant section) → `ARCHITECTURE.md`/`DATA_MODEL.md` as needed → the current task file in `/docs/tasks/`.
2. **Restate the slice** it's about to build in one or two sentences, including the offline and i18n implications. Surface any ambiguity now.
3. **Implement one vertical slice** — UI + local data + sync + RLS for a single feature — not a broad scaffold.
4. **Write tests** for the logic that matters (placement, scoring, sync reconciliation, RLS scope).
5. **Verify** `npm run build` and tests pass; check the offline path manually or with a test.
6. **Commit** with a clear message referencing the task, then stop and report. Don't silently roll into the next task.

## How to write a good task for the agent

Keep tasks small, vertical, and testable. A good task names: the user role, the feature, the offline behavior, the data touched, and the done criteria. Example:

> "Implement the volunteer attendance feature for one session. Volunteer sees today's grouped children, marks present/absent. Writes attendance rows to Dexie with client-side UUIDs and queues them for sync. Add the `attendance` RLS policy scoping to the volunteer's site. Localize all strings. Done when it works offline, syncs idempotently, and has a sync-reconciliation test."

Avoid tasks like "build the volunteer module" — too broad for one coherent session.

## Conventions that keep agent-written code coherent

- **Feature-sliced structure.** Each feature lives under `/src/features/<name>` with its own components, hooks, and local data access. Shared UI goes in `/src/ui`; pure helpers in `/src/lib`.
- **Data access goes through `/src/db`.** Components never touch IndexedDB or Supabase directly — they call the db/sync layer. This keeps the offline-first invariant enforceable in one place.
- **One source of strings.** All copy in `/src/i18n` locale files. PRs adding raw strings to components should be rejected.
- **One source of design tokens.** Colors/spacing/type in `tailwind.config`. No inline hex.
- **RLS travels with the table.** Any migration that adds a table includes its policy in the same change.
- **Tests live next to logic.** Especially for placement, scoring, and sync.

## Guardrails — always confirm before doing

The agent must pause and ask before:
- Changing the tech stack or adding a heavy dependency.
- Changing the data model or an enum.
- Touching auth, RLS scope, consent, or payment flows.
- Anything that would store additional child PII.
- Bulk/destructive operations (dropping tables, deleting data, force-resync that discards local writes).

## Suggested session prompts (copy-paste starters)

- "Read CLAUDE.md and docs/SPEC.md section 3.1, then implement the next unchecked task in docs/tasks/phase-1.md. Restate the slice and flag ambiguity before coding."
- "Review the sync engine in src/db against ARCHITECTURE.md's conflict policy. Write tests for dropped-connection idempotency and fix any gaps."
- "Add RLS policies for the progress and assessments tables per DATA_MODEL.md. Include per-role test users that prove a volunteer can't read another site's data."

## Definition of done

Same as `CLAUDE.md`: offline-correct, fully localized, accessible on low-end small screens, RLS-covered, tested, and building clean. An agent should not mark a task done until all six hold.

## Keeping docs in sync

When a decision changes (stack, model, scope), update the relevant doc in `/docs` and note it in `CLAUDE.md` if it's project-wide. The docs are the agent's memory — stale docs produce wrong code.
