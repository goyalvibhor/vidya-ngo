-- Add the shared activity sync columns used by the Phase 1 sync engine.

alter table enrollments add column if not exists client_ts bigint not null default 0;
alter table enrollments add column if not exists synced_at timestamptz;

alter table assessments add column if not exists synced_at timestamptz;

alter table sessions add column if not exists client_ts bigint not null default 0;
alter table sessions add column if not exists synced_at timestamptz;

alter table attendance add column if not exists client_ts bigint not null default 0;
alter table attendance add column if not exists synced_at timestamptz;
