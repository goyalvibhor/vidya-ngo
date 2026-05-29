# ARCHITECTURE.md — System & Offline Architecture

This describes how the system fits together, with emphasis on the offline-first design that is central to the product. Read alongside `DATA_MODEL.md`.

## High-level shape

```
[ Low-end Android browser ]
   PWA (React + TS + Vite)
   ├─ App shell cached by Workbox service worker
   ├─ Media runtime-cached per downloaded content bundle
   └─ Dexie (IndexedDB) = on-device source of truth
            │  (sync engine: queue + reconcile)
            ▼
[ Supabase ]
   ├─ Postgres (canonical server data)
   ├─ Auth (roles)
   ├─ Storage (compressed media, lesson bundles)
   └─ Row-Level Security (all access control)
            │
            ▼
[ Vercel/Netlify static hosting + CI/CD ]
```

## Offline-first model (the core idea)

The device is authoritative for the user's own field activity. The app **always reads and writes Dexie first**, then syncs. The UI never blocks on the network.

### Data classification

- **Reference data** (subjects, levels, lessons, content assets): server-owned, mostly read-only on device. Downloaded as **content bundles** per level. Refreshed when online; safe to cache aggressively.
- **Activity data** (assessments, progress, attendance, sessions, enrollments): created in the field, often offline. Generated on-device with a client-side UUID, written to Dexie, and queued for upload.

### Why client-side UUIDs

Every activity row gets its UUID generated on the device (not a server sequence) so records created offline are globally unique and can be created, referenced, and related to each other before they ever reach the server. This is why the data model uses UUID primary keys everywhere.

## Sync engine

A background process (runs on app start, on regaining connectivity, and periodically) does:

1. **Push:** drain the local write queue (ordered) to Supabase. Mark each row `synced_at` on success.
2. **Pull:** fetch reference-data updates and any server-side changes to the user's scope since last sync.
3. **Reconcile:** apply conflict policy.

### Conflict policy (Phase 1)

- **Activity data: last-write-wins per row**, keyed on a monotonic client timestamp. Field activity is mostly append-only (a new assessment, a new attendance mark), so true conflicts are rare. Document any field where last-write-wins is unsafe and handle it explicitly.
- **Reference data:** server always wins; the device mirrors it. Never let the device mutate reference data.
- The queue is **idempotent**: re-pushing an already-synced row (same UUID) is a no-op upsert, so a dropped connection mid-sync never duplicates data.

### Content bundles

A level's lessons + their media are packaged so a volunteer can download everything for the levels their site needs, then operate offline. Bundles are versioned; the device checks for a newer version when online and updates in the background without interrupting an active session.

## Security model

- **RLS is the access-control layer.** There is no trusted custom server in Phase 1, so every table must have policies that enforce the role/scope rules in `SPEC.md`. A table without a policy is a security bug.
- Volunteers are scoped to their site(s); parents to their child(ren); learners to themselves; admins broad; donors/public to aggregate-only views.
- **No secrets in the client bundle.** Use Supabase anon key (RLS-protected) on the client; privileged operations go through Supabase policies/functions, never an embedded service key.
- **Guardian consent gate:** a child record does not sync until its `consent` flag is set by an authorized adult. Enforce this in both the client and an RLS/check constraint.

## Internationalization

- All strings via `react-i18next`; locale files in `/src/i18n`.
- Content (lessons) is localized at the data layer: lessons/assets carry a `language` and the app serves the active language.
- Layout must tolerate longer translated strings and be RTL-ready.

## Performance

- Workbox precaches the app shell; media is runtime-cached per bundle, not all upfront.
- Code-split by feature slice (learner/volunteer/parent/admin) so a learner device never downloads admin code.
- Keep animations to transform/opacity; respect `prefers-reduced-motion`.
- Budget: cached second-load interactive < 5s on low-end Android.

## Testing strategy

- Unit-test pure logic: level placement, scoring/adaptive rules, sync reconciliation.
- Test the sync engine against simulated offline/online transitions and dropped connections (idempotency).
- Test RLS policies with per-role test users (a volunteer must not read another site's children).
- Test i18n by running the core flows in both languages.

## Deployment

- GitHub → CI runs typecheck + tests + build → deploy to Vercel/Netlify.
- Supabase migrations live in `/supabase/migrations` and are applied as part of release; RLS policies are versioned in `/supabase/policies` and reviewed in the same PR as the table they protect.
