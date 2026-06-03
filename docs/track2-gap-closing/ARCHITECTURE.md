# ARCHITECTURE.md — Track 2: Gap-Closing Numeracy

System design for the gap-closing track. Its defining architectural difference from the foundational track is **online-first, graceful-on-blip** — there is no offline-first sync engine. Read alongside this folder's `SPEC.md` and `DATA_MODEL.md`. The root `CLAUDE.md` constraints still apply.

## High-level shape

```
[ Borrowed Android phone, browser ]
   PWA (React + TS + Vite) — installable, audio-first
   ├─ App shell cached by service worker (fast reopen)
   ├─ Active-session cache: current concept's worked example,
   │   problem set, and media (so a blip doesn't break the session)
   └─ Answer queue: the child's in-progress answers held locally,
       flushed to the server when the connection is up
            │  (normal path: direct online reads/writes)
            ▼
[ Supabase ]
   ├─ Postgres (canonical data — the source of truth)
   ├─ Auth (roles)
   ├─ Storage (audio, images for worked examples/problems)
   └─ Row-Level Security (all access control)
            │
            ▼
[ Vercel/Netlify static hosting + CI/CD ]
```

## The key difference from Track 1

Track 1 (foundational) is **offline-first**: the device is the source of truth and a full sync engine reconciles with the server. That is the single most complex part of Track 1.

Track 2 is **online-first**: **Supabase is the source of truth**, the app reads and writes to it directly during normal use, and there is **no sync engine, no conflict resolution, no content-bundle versioning**. This is a deliberate, large simplification justified by the decision that connectivity is not the blocker for this audience.

What replaces the sync engine is a thin **graceful-on-blip** layer — see below. Do not reintroduce offline-first machinery; if a requirement seems to need it, raise it rather than building a sync engine.

## Graceful-on-blip layer (the only "offline" code in this track)

The goal is narrow: a child on a flaky evening connection must never lose work or get blocked mid-session, because their phone time is limited and frustration kills retention.

1. **Active-session cache.** When a child starts a concept, fetch and cache that concept's worked example, its problem set, and the associated audio/images. The child can complete the current concept even if the connection drops for a few minutes.
2. **Answer queue.** As the child answers, write answers to a small local queue (and update the UI immediately). When the connection is up, flush the queue to Supabase. On reflush, use the answer's client-generated id as an idempotency key so a retried flush never double-records.
3. **Resume.** On reopen, restore the child to exactly where they left off (current concept, position in the set) from the cache + server state.
4. **Scope.** This layer caches only the **active session**. It does not pre-download the whole curriculum, does not mirror the database, and does not try to keep working indefinitely offline. If the connection is down at session start (nothing cached yet), show a calm "need a connection to start — try again in a moment" state, not an error.

Because the cache is session-scoped and the server is authoritative, there are no real write conflicts to resolve: the queue is append-only attempts keyed by id, and the server upserts idempotently.

## Data flow (normal, online)

- **Reads:** content (topics, concepts, items, media) and the child's state (current level, mastery, gap) are read from Supabase directly, cheaply, with the active concept cached.
- **Writes:** each answer attempt, each concept mastery event, each check-test result is written to Supabase (via the queue, which is usually flushed immediately). Client-generated ids make writes idempotent.

## Auto-assessment & progression logic

- **Where it runs:** answer-checking for MCQ/numeric/step-by-step is deterministic and runs client-side for instant feedback, then the attempt is recorded server-side. The **mastery decision** (threshold met? check-test passed?) is computed from recorded attempts; compute it in one place (a shared module, or a Postgres function/view) so client and reporting agree.
- **Threshold:** a concept is mastered when the child meets the practice-set threshold (see `DATA_MODEL.md`). A topic unlocks the next only on passing its check-test.
- **Gap computation:** gap = enrolled_grade − demonstrated_level_grade, computed from the child's current mastered level against their enrolled grade. Baseline gap is frozen at entry placement; current gap recomputes as they progress. Keep this in the single shared logic location.

## Security model

- **RLS is the access-control layer** (no trusted custom server). Every table has policies enforcing `SPEC.md` roles: learner→self, volunteer→their site's children, parent→their own child (read-only), admin→broad, donor→aggregate only.
- **No secrets in the client.** Anon key only; privileged operations via RLS/Postgres functions.
- **Guardian consent gate:** a child record is not created/usable until consent is set by the onboarding volunteer with the guardian present. Enforce in client and with a DB constraint.
- **Parent phone boundary:** this track runs on a parent's personal device. Store no parent personal data beyond what's needed; never co-mingle parent identity into the child's learning records.

## Internationalization & audio

- All UI strings via `react-i18next`. Content (problems, worked examples, hints) carries a `language` and is served in the active language.
- **Audio-first is mandatory:** every instruction, problem statement, and hint has an audio asset. The app must be fully operable by a child who cannot yet read, by listening and tapping.

## Performance

- Service worker precaches the app shell for fast reopen (the child reopens often on a borrowed phone).
- Fetch only the active topic/concept; lazy-load media per concept. Do not bulk-download the curriculum.
- Keep within the root performance budget on low-end Android. Cheap animations only; respect `prefers-reduced-motion`.

## Testing strategy

- Unit-test the deterministic checkers (MCQ/numeric/step-by-step) and the mastery + gap logic (threshold met/not, check-test gating, baseline vs current gap).
- Test the graceful-on-blip layer: drop the connection mid-concept (child still finishes), queue flush after reconnect is idempotent (no double-recorded attempts), resume restores exact position, cold start with no connection shows the calm retry state.
- Test RLS per role (a volunteer cannot read another site's child; a parent sees only their own child).
- Test i18n + audio fallback in both languages.

## Deployment

- GitHub → CI (typecheck + tests + build) → Vercel/Netlify.
- Supabase migrations in `/supabase/migrations`; RLS policies versioned and reviewed in the same PR as the table they protect. (Shared Supabase project with the rest of the app; this track's tables are additive — see `DATA_MODEL.md`.)
