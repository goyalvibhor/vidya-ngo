-- =============================================================================
-- Migration: 001 — Initial schema
-- Apply with: supabase db push  (or paste into the Supabase SQL editor)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type user_role as enum ('learner', 'volunteer', 'parent', 'admin', 'donor');
create type asset_type as enum ('audio', 'image', 'video', 'interactive');
create type assessment_kind as enum ('baseline', 'endline', 'periodic');
create type progress_status as enum ('not_started', 'in_progress', 'completed');

-- ---------------------------------------------------------------------------
-- Reference tables (server-owned; devices mirror read-only copies)
-- ---------------------------------------------------------------------------

create table regions (
  id   uuid primary key default gen_random_uuid(),
  name text not null,
  state text
);

create table sites (
  id        uuid primary key default gen_random_uuid(),
  region_id uuid not null references regions(id),
  name      text not null,
  lat       double precision,
  lng       double precision
);

create table subjects (
  id   uuid primary key default gen_random_uuid(),
  name text not null
);

create table levels (
  id         uuid primary key default gen_random_uuid(),
  subject_id uuid not null references subjects(id),
  name       text not null,
  rank       int  not null  -- ascending difficulty within the subject
);

-- ---------------------------------------------------------------------------
-- Users (one row per person. Staff/parent accounts may be linked to Auth via
-- auth_user_id; shared-device learner rows do not need their own password.)
-- ---------------------------------------------------------------------------

create table users (
  id          uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  name        text      not null,
  role        user_role not null,
  site_id     uuid references sites(id),
  guardian_id uuid references users(id),  -- parent → child link
  created_by  uuid references users(id),  -- volunteer who registered the child
  language    text      not null default 'en',
  consent     boolean   not null default false,  -- guardian consent gate
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------

create table lessons (
  id          uuid primary key default gen_random_uuid(),
  level_id    uuid not null references levels(id),
  subject_id  uuid not null references subjects(id),
  title       text not null,
  order_index int  not null,
  language    text not null default 'en'
);

create table content_assets (
  id        uuid primary key default gen_random_uuid(),
  lesson_id uuid      not null references lessons(id),
  type      asset_type not null,
  url       text      not null,
  size_kb   int
);

-- ---------------------------------------------------------------------------
-- Activity tables (created offline on device, synced to server)
-- All PKs are client-generated UUIDs so rows can exist offline before sync.
-- ---------------------------------------------------------------------------

create table enrollments (
  id          uuid primary key,  -- client-generated
  user_id     uuid not null references users(id),
  level_id    uuid not null references levels(id),
  enrolled_at date not null default current_date,
  client_ts   bigint not null,
  synced_at   timestamptz
);

create table assessments (
  id        uuid primary key,  -- client-generated
  user_id   uuid not null references users(id),
  level_id  uuid not null references levels(id),  -- placement result
  kind      assessment_kind not null,
  taken_at  date  not null default current_date,
  client_ts bigint not null,  -- monotonic; used for last-write-wins
  synced_at timestamptz
);

create table progress (
  id        uuid primary key,  -- client-generated
  user_id   uuid not null references users(id),
  lesson_id uuid not null references lessons(id),
  status    progress_status not null default 'not_started',
  score     int,
  client_ts  bigint not null,
  synced_at timestamptz
);

create table sessions (
  id           uuid primary key,  -- client-generated
  run_by       uuid not null references users(id),
  site_id      uuid not null references sites(id),
  session_date date not null default current_date,
  client_ts    bigint not null,
  synced_at    timestamptz
);

create table attendance (
  id         uuid primary key,  -- client-generated
  session_id uuid    not null references sessions(id),
  user_id    uuid    not null references users(id),
  present    boolean not null default false,
  client_ts  bigint  not null,
  synced_at  timestamptz
);

-- ---------------------------------------------------------------------------
-- Indexes to support common query patterns
-- ---------------------------------------------------------------------------

create index on levels(subject_id, rank);
create index on lessons(level_id, order_index);
create index on enrollments(user_id);
create index on assessments(user_id, kind);
create unique index on progress(user_id, lesson_id);
create index on sessions(site_id, session_date);
create index on attendance(session_id);
create index on users(site_id);
create index on users(guardian_id);

-- ---------------------------------------------------------------------------
-- Helper functions for RLS (security definer so they bypass RLS themselves)
-- ---------------------------------------------------------------------------

create or replace function public.current_user_role()
returns user_role as $$
  select role
  from public.users
  where auth_user_id = auth.uid() or id = auth.uid()
  limit 1
$$ language sql security definer stable;

create or replace function public.current_user_id()
returns uuid as $$
  select id
  from public.users
  where auth_user_id = auth.uid() or id = auth.uid()
  limit 1
$$ language sql security definer stable;

create or replace function public.current_user_site_id()
returns uuid as $$
  select site_id
  from public.users
  where auth_user_id = auth.uid() or id = auth.uid()
  limit 1
$$ language sql security definer stable;

-- ---------------------------------------------------------------------------
-- Row-Level Security
-- Enable RLS on every table. A table without a policy is a security bug.
-- ---------------------------------------------------------------------------

alter table regions         enable row level security;
alter table sites           enable row level security;
alter table subjects        enable row level security;
alter table levels          enable row level security;
alter table lessons         enable row level security;
alter table content_assets  enable row level security;
alter table users           enable row level security;
alter table enrollments     enable row level security;
alter table assessments     enable row level security;
alter table progress        enable row level security;
alter table sessions        enable row level security;
alter table attendance      enable row level security;

-- === REFERENCE TABLES (regions, sites, subjects, levels, lessons, content_assets) ===
-- Readable by any authenticated user; writable by admin only.

create policy "reference_regions_read"
  on regions for select
  to authenticated
  using (true);

create policy "reference_regions_admin_write"
  on regions for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reference_sites_read"
  on sites for select
  to authenticated
  using (true);

create policy "reference_sites_admin_write"
  on sites for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reference_subjects_read"
  on subjects for select
  to authenticated
  using (true);

create policy "reference_subjects_admin_write"
  on subjects for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reference_levels_read"
  on levels for select
  to authenticated
  using (true);

create policy "reference_levels_admin_write"
  on levels for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reference_lessons_read"
  on lessons for select
  to authenticated
  using (true);

create policy "reference_lessons_admin_write"
  on lessons for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reference_content_assets_read"
  on content_assets for select
  to authenticated
  using (true);

create policy "reference_content_assets_admin_write"
  on content_assets for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- === USERS ===
-- Consent gate: child rows with consent = false are only visible to their
-- creating volunteer and admins until consent is granted.

create policy "users_select"
  on users for select
  to authenticated
  using (
    -- admin sees all
    public.current_user_role() = 'admin'
    -- signed-in users see their own person row
    or id = public.current_user_id()
    -- learner sees only themselves
    or (public.current_user_role() = 'learner' and id = public.current_user_id())
    -- parent sees themselves + their children
    or (public.current_user_role() = 'parent'
        and (id = public.current_user_id() or guardian_id = public.current_user_id()))
    -- volunteer sees users at their site; consent gate applies
    or (public.current_user_role() = 'volunteer'
        and site_id = public.current_user_site_id()
        and (consent = true or created_by = public.current_user_id()))
  );

create policy "users_insert"
  on users for insert
  to authenticated
  with check (
    -- volunteer can register new learners at their own site
    (public.current_user_role() = 'volunteer'
     and site_id = public.current_user_site_id()
     and role = 'learner'
     and auth_user_id is null
     and created_by = public.current_user_id())
    -- admin can create any user
    or public.current_user_role() = 'admin'
  );

create policy "users_update"
  on users for update
  to authenticated
  using (
    -- volunteer can update learners at their site (e.g. set consent)
    (public.current_user_role() = 'volunteer'
     and site_id = public.current_user_site_id()
     and role = 'learner')
    -- user can update their own language preference
    or id = public.current_user_id()
    -- admin can update anyone
    or public.current_user_role() = 'admin'
  )
  with check (
    (public.current_user_role() = 'volunteer'
     and site_id = public.current_user_site_id()
     and role = 'learner')
    or id = public.current_user_id()
    or public.current_user_role() = 'admin'
  );

-- === ENROLLMENTS ===

create policy "enrollments_select"
  on enrollments for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    -- parent sees their children's enrollments
    or exists (
      select 1 from users c
      where c.id = enrollments.user_id and c.guardian_id = public.current_user_id()
    )
    -- volunteer sees learners at their site
    or exists (
      select 1 from users c
      where c.id = enrollments.user_id
        and c.site_id = public.current_user_site_id()
        and (c.consent = true or c.created_by = public.current_user_id())
    )
  );

create policy "enrollments_insert"
  on enrollments for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = enrollments.user_id
            and c.site_id = public.current_user_site_id()
        ))
  );

create policy "enrollments_update"
  on enrollments for update
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = enrollments.user_id
            and c.site_id = public.current_user_site_id()
        ))
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = enrollments.user_id
            and c.site_id = public.current_user_site_id()
        ))
  );

-- === ASSESSMENTS ===

create policy "assessments_select"
  on assessments for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or exists (
      select 1 from users c
      where c.id = assessments.user_id and c.guardian_id = public.current_user_id()
    )
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = assessments.user_id
            and c.site_id = public.current_user_site_id()
            and (c.consent = true or c.created_by = public.current_user_id())
        ))
  );

create policy "assessments_insert"
  on assessments for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = assessments.user_id
            and c.site_id = public.current_user_site_id()
        ))
  );

create policy "assessments_update"
  on assessments for update
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = assessments.user_id
            and c.site_id = public.current_user_site_id()
        ))
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = assessments.user_id
            and c.site_id = public.current_user_site_id()
        ))
  );

-- === PROGRESS ===

create policy "progress_select"
  on progress for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or exists (
      select 1 from users c
      where c.id = progress.user_id and c.guardian_id = public.current_user_id()
    )
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = progress.user_id
            and c.site_id = public.current_user_site_id()
            and (c.consent = true or c.created_by = public.current_user_id())
        ))
  );

create policy "progress_insert"
  on progress for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    -- learner writes their own progress
    or user_id = public.current_user_id()
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = progress.user_id
            and c.site_id = public.current_user_site_id()
            and c.consent = true
            and c.created_by = public.current_user_id()
        ))
  );

create policy "progress_update"
  on progress for update
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = progress.user_id
            and c.site_id = public.current_user_site_id()
            and c.consent = true
            and c.created_by = public.current_user_id()
        ))
  )
  with check (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from users c
          where c.id = progress.user_id
            and c.site_id = public.current_user_site_id()
            and c.consent = true
            and c.created_by = public.current_user_id()
        ))
  );

-- === SESSIONS ===

create policy "sessions_select"
  on sessions for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or run_by = public.current_user_id()
    or (public.current_user_role() = 'volunteer'
        and site_id = public.current_user_site_id())
  );

create policy "sessions_insert"
  on sessions for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and run_by = public.current_user_id()
        and site_id = public.current_user_site_id())
  );

create policy "sessions_update"
  on sessions for update
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer' and run_by = public.current_user_id())
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer' and run_by = public.current_user_id())
  );

-- === ATTENDANCE ===

create policy "attendance_select"
  on attendance for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or exists (
      select 1 from sessions s
      where s.id = attendance.session_id
        and (s.run_by = public.current_user_id()
             or (public.current_user_role() = 'volunteer'
                 and s.site_id = public.current_user_site_id()))
    )
    or exists (
      select 1 from users c
      where c.id = attendance.user_id and c.guardian_id = public.current_user_id()
    )
  );

create policy "attendance_insert"
  on attendance for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from sessions s
          where s.id = attendance.session_id and s.run_by = public.current_user_id()
        ))
  );

create policy "attendance_update"
  on attendance for update
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from sessions s
          where s.id = attendance.session_id and s.run_by = public.current_user_id()
        ))
  )
  with check (
    public.current_user_role() = 'admin'
    or (public.current_user_role() = 'volunteer'
        and exists (
          select 1 from sessions s
          where s.id = attendance.session_id and s.run_by = public.current_user_id()
        ))
  );

