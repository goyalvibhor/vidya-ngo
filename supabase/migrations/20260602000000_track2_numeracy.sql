-- =============================================================================
-- Migration: Track 2 — Gap-Closing Numeracy (additive)
-- Creates the numeracy content hierarchy, learner-state tables, enums, indexes,
-- and RLS policies.  Does not touch any Track 1 table.
--
-- Auth assumption: Track 2 learners (children) receive their own Supabase Auth
-- account at onboarding (volunteer creates it on the parent's phone).  This lets
-- the child write their own attempts directly under their own session.  The
-- onboarding task must create that auth account; policies below rely on it.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type num_item_type      as enum ('mcq', 'numeric', 'step');
create type num_item_role      as enum ('worked_example', 'guided', 'independent', 'checktest');
create type num_placement_kind as enum ('baseline', 'reassessment');

-- ---------------------------------------------------------------------------
-- Content hierarchy (server-owned reference data; admin-writable only)
-- Topics → Concepts → Items
-- ---------------------------------------------------------------------------

create table numeracy_topics (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  rank             int  not null unique,                          -- ascending difficulty; must equal grade_equiv order
  grade_equivalent int  not null check (grade_equivalent between 1 and 5),
  outcome_ref      text                                           -- NIPUN Lakshya / NCERT learning-outcome reference
);

create table numeracy_concepts (
  id       uuid primary key default gen_random_uuid(),
  topic_id uuid not null references numeracy_topics(id),
  name     text not null,
  rank     int  not null                                          -- ordering within the topic
);

create table numeracy_items (
  id         uuid          primary key default gen_random_uuid(),
  concept_id uuid          not null references numeracy_concepts(id),
  type       num_item_type not null,
  role       num_item_role not null,
  prompt     text          not null,
  answer     jsonb         not null,    -- correct answer / step structure for auto-checker
  language   text          not null default 'en',
  audio_url  text,                      -- audio-first: instruction/problem audio asset
  image_url  text
);

-- ---------------------------------------------------------------------------
-- Learner profile (track-specific; avoids bloating the shared users table)
-- Created by the volunteer at onboarding after consent is set.
-- ---------------------------------------------------------------------------

create table numeracy_learner_profile (
  user_id        uuid primary key references users(id) on delete cascade,
  enrolled_grade int  not null check (enrolled_grade between 1 and 5)
);

-- ---------------------------------------------------------------------------
-- Learner state
-- ---------------------------------------------------------------------------

-- Entry placement and subsequent reassessments (written by volunteer)
create table numeracy_placements (
  id        uuid               primary key default gen_random_uuid(),
  user_id   uuid               not null references users(id),
  topic_id  uuid               not null references numeracy_topics(id),  -- demonstrated level
  kind      num_placement_kind not null,
  taken_at  date               not null default current_date,
  client_ts bigint             not null
);

-- Per-concept mastery state (upserted by the learner when threshold is met)
create table numeracy_mastery (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references users(id),
  concept_id  uuid        not null references numeracy_concepts(id),
  mastered    boolean     not null default false,
  score       int,                      -- practice-set threshold score achieved (0–100)
  achieved_at timestamptz,
  unique (user_id, concept_id)
);

-- Per-topic check-test results (written by the learner; gates next topic)
create table numeracy_checktest_results (
  id       uuid        primary key default gen_random_uuid(),
  user_id  uuid        not null references users(id),
  topic_id uuid        not null references numeracy_topics(id),
  passed   boolean     not null,
  score    int         not null,        -- percentage correct (0–100)
  taken_at timestamptz not null default now()
);

-- Append-only attempt log (id is CLIENT-generated; idempotency key for queue flush)
create table numeracy_attempts (
  id          uuid        primary key,  -- CLIENT-generated UUID
  user_id     uuid        not null references users(id),
  item_id     uuid        not null references numeracy_items(id),
  given       jsonb       not null,
  correct     boolean     not null,
  client_ts   bigint      not null,
  recorded_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index on numeracy_topics(grade_equivalent);
create index on numeracy_concepts(topic_id, rank);
create index on numeracy_items(concept_id, role);
create index on numeracy_placements(user_id, kind);
create index on numeracy_placements(taken_at);
create index on numeracy_mastery(user_id);
create index on numeracy_mastery(concept_id);
create index on numeracy_checktest_results(user_id, topic_id);
create index on numeracy_attempts(user_id);
create index on numeracy_attempts(item_id);
create index on numeracy_attempts(client_ts);   -- used by gap computation queries

-- ---------------------------------------------------------------------------
-- Enable RLS on every new table.  A table without a policy is a bug.
-- ---------------------------------------------------------------------------

alter table numeracy_topics              enable row level security;
alter table numeracy_concepts            enable row level security;
alter table numeracy_items               enable row level security;
alter table numeracy_learner_profile     enable row level security;
alter table numeracy_placements          enable row level security;
alter table numeracy_mastery             enable row level security;
alter table numeracy_checktest_results   enable row level security;
alter table numeracy_attempts            enable row level security;

-- =============================================================================
-- RLS POLICIES
--
-- Role matrix:
--   learner  → reads/writes only their own rows (consent gate applies to writes)
--   volunteer → reads site's children (consent = true); writes placements + profile
--   parent   → reads their own child's rows; no write on learning records
--   admin    → full access on all tables
--   donor    → no access (no policy = default deny)
--
-- Helper functions used below are defined in migration 20260101000000:
--   public.current_user_role()    → user_role
--   public.current_user_id()      → uuid
--   public.current_user_site_id() → uuid
-- =============================================================================

-- ============================================================
-- CONTENT TABLES  (numeracy_topics / _concepts / _items)
-- Any authenticated user can read; only admins can write.
-- ============================================================

create policy "num_topics_select"
  on numeracy_topics for select
  to authenticated
  using (true);

create policy "num_topics_admin_write"
  on numeracy_topics for all
  to authenticated
  using     (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "num_concepts_select"
  on numeracy_concepts for select
  to authenticated
  using (true);

create policy "num_concepts_admin_write"
  on numeracy_concepts for all
  to authenticated
  using     (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "num_items_select"
  on numeracy_items for select
  to authenticated
  using (true);

create policy "num_items_admin_write"
  on numeracy_items for all
  to authenticated
  using     (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- ============================================================
-- NUMERACY_LEARNER_PROFILE
-- Volunteer creates at onboarding (consent must be set first).
-- Learner + parent + volunteer-at-site can read.
-- ============================================================

create policy "num_profile_select"
  on numeracy_learner_profile for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    -- learner sees their own profile
    or user_id = public.current_user_id()
    -- parent sees their child's profile
    or exists (
      select 1 from users c
      where c.id = numeracy_learner_profile.user_id
        and c.guardian_id = public.current_user_id()
        and c.consent = true
    )
    -- volunteer sees children at their site (consent gate)
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_learner_profile.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

create policy "num_profile_insert"
  on numeracy_learner_profile for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    -- volunteer creates profile at onboarding; consent must already be set
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_learner_profile.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

create policy "num_profile_update"
  on numeracy_learner_profile for update
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_learner_profile.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  )
  with check (
    public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_learner_profile.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

-- ============================================================
-- NUMERACY_PLACEMENTS
-- Written by volunteer (baseline + reassessment).
-- Read by learner (self), parent (own child), volunteer (site), admin.
-- ============================================================

create policy "num_placements_select"
  on numeracy_placements for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or exists (
      select 1 from users c
      where c.id = numeracy_placements.user_id
        and c.guardian_id = public.current_user_id()
        and c.consent = true
    )
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_placements.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

create policy "num_placements_insert"
  on numeracy_placements for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_placements.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

-- ============================================================
-- NUMERACY_MASTERY
-- Written by the learner (via the self-teaching loop) or admin.
-- Upserted on (user_id, concept_id); both insert + update policies required.
-- Read by learner, parent (own child), volunteer (site), admin.
-- ============================================================

create policy "num_mastery_select"
  on numeracy_mastery for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or exists (
      select 1 from users c
      where c.id = numeracy_mastery.user_id
        and c.guardian_id = public.current_user_id()
        and c.consent = true
    )
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_mastery.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

create policy "num_mastery_insert"
  on numeracy_mastery for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    -- learner writes their own mastery; consent gate enforced
    or (
      user_id = public.current_user_id()
      and exists (
        select 1 from users
        where id = public.current_user_id()
          and consent = true
      )
    )
  );

create policy "num_mastery_update"
  on numeracy_mastery for update
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
  )
  with check (
    public.current_user_role() = 'admin'
    or (
      user_id = public.current_user_id()
      and exists (
        select 1 from users
        where id = public.current_user_id()
          and consent = true
      )
    )
  );

-- ============================================================
-- NUMERACY_CHECKTEST_RESULTS
-- Written by the learner when a check-test is submitted; gates next topic.
-- Read by learner, parent (own child), volunteer (site), admin.
-- ============================================================

create policy "num_checktest_select"
  on numeracy_checktest_results for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or exists (
      select 1 from users c
      where c.id = numeracy_checktest_results.user_id
        and c.guardian_id = public.current_user_id()
        and c.consent = true
    )
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_checktest_results.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

create policy "num_checktest_insert"
  on numeracy_checktest_results for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    or (
      user_id = public.current_user_id()
      and exists (
        select 1 from users
        where id = public.current_user_id()
          and consent = true
      )
    )
  );

-- ============================================================
-- NUMERACY_ATTEMPTS
-- Append-only answer log; id is CLIENT-generated for idempotent queue flushes.
-- Flush pattern: INSERT ... ON CONFLICT (id) DO NOTHING  (insert policy only needed).
-- Written by the learner; consent gate applies.
-- Read by learner, parent (own child), volunteer (site), admin.
-- ============================================================

create policy "num_attempts_select"
  on numeracy_attempts for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or user_id = public.current_user_id()
    or exists (
      select 1 from users c
      where c.id = numeracy_attempts.user_id
        and c.guardian_id = public.current_user_id()
        and c.consent = true
    )
    or (
      public.current_user_role() = 'volunteer'
      and exists (
        select 1 from users c
        where c.id = numeracy_attempts.user_id
          and c.site_id = public.current_user_site_id()
          and c.consent = true
      )
    )
  );

create policy "num_attempts_insert"
  on numeracy_attempts for insert
  to authenticated
  with check (
    public.current_user_role() = 'admin'
    -- learner inserts their own attempts; consent gate enforced
    or (
      user_id = public.current_user_id()
      and exists (
        select 1 from users
        where id = public.current_user_id()
          and consent = true
      )
    )
  );
