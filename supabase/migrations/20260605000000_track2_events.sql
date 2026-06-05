-- =============================================================================
-- Migration: Track 2 analytics events
-- Adds the numeracy_events table for topic-completion telemetry.
-- Privacy: stores only user_id + topic_id + timing. No content, no PII.
-- Aggregate queries group by site via users.site_id join.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Event type enum
-- ---------------------------------------------------------------------------

create type num_event_type as enum ('topic_complete', 'topic_attempt');

-- ---------------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------------

create table numeracy_events (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references users(id),
  topic_id    uuid        not null references numeracy_topics(id),
  event_type  num_event_type not null,
  duration_ms int,          -- null for events where duration isn't tracked
  taken_at    timestamptz not null default now()
);

create index on numeracy_events(user_id);
create index on numeracy_events(topic_id);
create index on numeracy_events(taken_at);
create index on numeracy_events(event_type, taken_at);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table numeracy_events enable row level security;

-- Learner: insert and select own rows
create policy "learner_select_own_events"
  on numeracy_events for select
  using (
    public.current_user_role() = 'learner'
    and user_id = public.current_user_id()
  );

create policy "learner_insert_own_events"
  on numeracy_events for insert
  with check (
    public.current_user_role() = 'learner'
    and user_id = public.current_user_id()
  );

-- Volunteer: select events for own site's learners (consent gate)
create policy "volunteer_select_site_events"
  on numeracy_events for select
  using (
    public.current_user_role() = 'volunteer'
    and exists (
      select 1 from users c
      where c.id = numeracy_events.user_id
        and c.site_id = public.current_user_site_id()
        and c.consent = true
    )
  );

-- Parent: select own child's events
create policy "parent_select_child_events"
  on numeracy_events for select
  using (
    public.current_user_role() = 'parent'
    and exists (
      select 1 from users c
      where c.id = numeracy_events.user_id
        and c.guardian_id = public.current_user_id()
    )
  );

-- Admin: full access
create policy "admin_all_events"
  on numeracy_events for all
  using (public.current_user_role() = 'admin');
