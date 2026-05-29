# DATA_MODEL.md — Data Model

The canonical schema. The ER diagram was reviewed separately; this file is the implementation reference. All primary keys are UUIDs generated client-side (see `ARCHITECTURE.md` for why). Every table needs an RLS policy enforcing `SPEC.md` section 2.

## Entities overview

- **users** — one table for all people; `role` enum distinguishes them. Self-referencing `guardian_id` links a parent to a child.
- **regions / sites** — geography for scoping and impact rollups.
- **subjects / levels** — the TaRL backbone. `levels.rank` orders them within a subject.
- **lessons / content_assets** — learning content; assets are the media (audio/image/video) used by lessons.
- **enrollments** — a child placed at a level (the result of grouping).
- **assessments** — baseline/endline placement events; produce a level.
- **progress** — per-lesson completion + score; the high-volume offline-written table.
- **sessions / attendance** — a volunteer's group meeting and who attended.

## Key relationships

- `users.site_id → sites.id`; `sites.region_id → regions.id`
- `users.guardian_id → users.id` (parent → child)
- `levels.subject_id → subjects.id`; `lessons.level_id → levels.id`; `lessons.subject_id → subjects.id`
- `content_assets.lesson_id → lessons.id`
- `enrollments.user_id → users.id`; `enrollments.level_id → levels.id`
- `assessments.user_id → users.id`; `assessments.level_id → levels.id` (the placement result)
- `progress.user_id → users.id`; `progress.lesson_id → lessons.id`
- `sessions.run_by → users.id`; `sessions.site_id → sites.id`
- `attendance.session_id → sessions.id`; `attendance.user_id → users.id`

## SQL sketch (Postgres / Supabase)

This is a starting point for the first migration, not the final schema. Add RLS policies in the same migration.

```sql
create type user_role as enum ('learner','volunteer','parent','admin','donor');
create type asset_type as enum ('audio','image','video','interactive');
create type assessment_kind as enum ('baseline','endline','periodic');
create type progress_status as enum ('not_started','in_progress','completed');

create table regions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  state text
);

create table sites (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references regions(id),
  name text not null,
  lat double precision,
  lng double precision
);

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role user_role not null,
  site_id uuid references sites(id),
  guardian_id uuid references users(id),   -- parent of this child
  language text not null default 'en',
  consent boolean not null default false,  -- guardian consent gate for child records
  created_at timestamptz not null default now()
);

create table subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

create table levels (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references subjects(id),
  name text not null,
  rank int not null            -- ascending difficulty within the subject
);

create table lessons (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references levels(id),
  subject_id uuid not null references subjects(id),
  title text not null,
  order_index int not null,
  language text not null default 'en'
);

create table content_assets (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references lessons(id),
  type asset_type not null,
  url text not null,
  size_kb int
);

create table enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  level_id uuid not null references levels(id),
  enrolled_at date not null default current_date
);

create table assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  level_id uuid not null references levels(id),   -- placement result
  kind assessment_kind not null,
  taken_at date not null default current_date,
  client_ts bigint not null                       -- for last-write-wins
);

create table progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  lesson_id uuid not null references lessons(id),
  status progress_status not null default 'not_started',
  score int,
  client_ts bigint not null,
  synced_at timestamptz
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  run_by uuid not null references users(id),
  site_id uuid not null references sites(id),
  session_date date not null default current_date
);

create table attendance (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id),
  user_id uuid not null references users(id),
  present boolean not null default false
);
```

## RLS policy intent (write these alongside the tables)

- `users`: a learner sees only their own row; a parent sees their own row + rows where `guardian_id = parent.id`; a volunteer sees users where `site_id` is one of their sites; admin sees all; donor sees none.
- `progress`/`assessments`/`attendance`/`enrollments`/`sessions`: scoped through the related child's site (volunteer) or the child themselves (learner) or the guardian (parent, read-only); admin full.
- Reference tables (`subjects`,`levels`,`lessons`,`content_assets`,`regions`,`sites`): readable by authenticated app users; writable by admin only.
- Child rows with `consent = false` must not be readable/syncable beyond the creating volunteer until consent is set.

## Dexie mirror (on device)

Mirror the activity tables and the reference tables the device needs offline. Dexie stores carry the same UUIDs. Maintain a separate `sync_queue` store listing unsynced row references in write order. Reference data is read-only on device.

## TaRL seed data (starter)

Insert these so the level framework exists from day one. Ranks ascend with difficulty.

**Subject: Reading**
| rank | level name |
|------|------------|
| 1 | Beginner |
| 2 | Letter |
| 3 | Word |
| 4 | Paragraph |
| 5 | Story |

**Subject: Math**
| rank | level name |
|------|------------|
| 1 | Number recognition (1-digit) |
| 2 | Number recognition (2-digit) |
| 3 | Subtraction |
| 4 | Division |

Placement logic: an assessment records the highest level the child demonstrably completes; that level id is written to `assessments.level_id` and a matching `enrollments` row groups the child. Re-assessment updates placement; level movement (rank change between baseline and endline) is the headline impact metric.
