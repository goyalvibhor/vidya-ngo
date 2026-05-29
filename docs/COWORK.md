# COWORK.md — How to Collaborate with Claude on This Project

A practical guide for the human side of the human–AI pair. The agent's rules live in
`CLAUDE.md` and `AGENT_WORKFLOW.md`. This file is for *you* — how to drive sessions,
review output, and keep quality high across many short bursts of work.

---

## The session model

One session = one slice. A slice is one feature (or sub-feature) taken from
top to bottom: UI → Dexie write → sync queue → RLS → tests → build. Never
ask for multiple slices in one session — the output becomes unreviable.

A good session ends with:
- `npm run build` and `npm run typecheck` passing
- A clean commit with a message you understand
- The task checkbox ticked in `docs/tasks/phase-N.md`

---

## How to start a session

**Copy this opener every time:**

```
Read CLAUDE.md, then read [the relevant doc] and implement the next
unchecked task in docs/tasks/phase-N.md. Restate the slice and flag
any ambiguity before writing a single line of code.
```

Fill in the relevant doc:
- Phase 0/1 learner work → `docs/SPEC.md section 3.1`
- Assessment work → `docs/SPEC.md section 3.2`
- Volunteer tools → `docs/SPEC.md section 3.3`
- Sync/offline → `docs/ARCHITECTURE.md`
- Schema/data → `docs/DATA_MODEL.md`

**Wait for the restatement.** Before Claude writes any code it should describe
what it's about to build, including which Dexie stores, which Supabase tables,
and how the offline path works. If the restatement is wrong or incomplete,
correct it there — that's cheaper than fixing code.

---

## While Claude is working

You don't need to watch every tool call. Wait for the summary, then:

1. **Read the diff, not the description.** The description says what was intended;
   the diff shows what actually happened. Check the diff in your editor or with
   `git diff`.

2. **Run the build yourself.**
   ```powershell
   npm run typecheck
   npm run build
   ```
   Never trust "build passes" without running it.

3. **Test the offline path manually** for any feature that writes data:
   - Open DevTools → Application → Service Workers → check "Offline"
   - Use the feature
   - Go online; verify data syncs to Supabase

4. **Check i18n.** Search `src/` for any literal English in JSX:
   ```powershell
   grep -r ">[A-Z]" src/features --include="*.tsx"
   ```
   Any match that isn't inside a `t()` call is a bug.

---

## How to redirect mid-session

If Claude starts building something you didn't ask for, or drifts into a later
phase:

> "Stop. Stay within the current task. Don't add features or touch
> [auth / payments / child PII / the data model] without asking me first."

If something is technically wrong:

> "That's not right — [explain what's wrong]. Fix only that; don't change
> anything else."

Be specific. "Fix the bug" without context often produces a different bug.

---

## What to check before committing

Run this checklist mentally before `git commit`:

- [ ] `npm run typecheck` exits 0
- [ ] `npm run build` exits 0 (requires Node 20+)
- [ ] No hardcoded English strings in `.tsx` files (use `t()`)
- [ ] No hardcoded hex colors or pixel values (use Tailwind tokens)
- [ ] Every new Dexie write goes through `sync_queue` before hitting Supabase
- [ ] Any new Supabase table has an RLS policy in the same migration
- [ ] New UI elements have a tap target of at least 48×48dp (`min-h-touch min-w-touch`)
- [ ] The feature works with DevTools → Offline checked

---

## Hard stops — always ask before proceeding

Claude knows to pause here, but you should catch it too if it doesn't:

| Category | Examples |
|---|---|
| Stack changes | Adding a new library, swapping a library, changing Vite config significantly |
| Data model changes | New columns, changed enum values, dropped tables |
| Auth / RLS | Changing who can read what, new roles, consent-gate logic |
| Child PII | Any new field on `users` where `role = 'learner'` |
| Payments | Anything touching Razorpay/Stripe (Phase 3 only) |
| Destructive ops | `DROP TABLE`, `DELETE FROM`, force-push, `git reset --hard` |

When in doubt: ask, don't guess.

---

## Picking up after a break

Before starting a new session after a gap:

1. Read `docs/tasks/phase-N.md` — find the first unchecked box.
2. Run `git log --oneline -5` to see where you left off.
3. Run `npm run typecheck` — confirm nothing broke in the meantime.
4. Start the session with the standard opener above.

Claude's memory does not persist between sessions. The `/docs` files and
the codebase itself are its memory. Keep them accurate.

---

## Common failure modes and fixes

| What went wrong | How to catch it | Fix |
|---|---|---|
| Claude added unasked-for features | Diff is bigger than expected | "Revert the parts outside the task scope." |
| Hardcoded strings slipped in | Build passes but strings appear in English in `hi` locale | `grep` for literals; ask Claude to replace with `t()` keys |
| RLS policy missing | A new table exists but no policy | "Add the RLS policy for `<table>` in a new migration." |
| Sync queue not used | Data written directly to Supabase, bypassing offline queue | "Rewrite the write path to go through Dexie + sync_queue first." |
| Build fails — Node version | `workbox-build` runtime error | Upgrade to Node 20+ (see note below) |
| Type errors after edits | `tsc` fails | "Fix the TypeScript errors in `<file>`. Don't change logic." |

**Node version note:** `npm run build` requires Node 20+. If you're on 18, run
`nvm install 20 && nvm use 20` before building. `npm run typecheck` works on Node 18.

---

## File map (quick reference)

| Want to... | File |
|---|---|
| Understand what to build next | `docs/tasks/phase-N.md` |
| Understand the full feature spec | `docs/SPEC.md` |
| Understand the data model | `docs/DATA_MODEL.md` |
| Understand offline/sync design | `docs/ARCHITECTURE.md` |
| Copy a ready-made session prompt | `docs/SCAFFOLD_PROMPTS.md` |
| See the phased plan | `docs/ROADMAP.md` |
| Know what Claude is allowed to do | `CLAUDE.md` |
| Apply the Supabase schema | `supabase/migrations/` |
| Seed TaRL reference data | `supabase/seed/001_tarl_reference_data.sql` |
| Set up test users | `supabase/seed/002_test_users.sql` |
| Read the RLS policies in plain English | `supabase/policies/rls_overview.md` |
