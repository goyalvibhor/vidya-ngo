-- Separate login identity from person records so shared-device learner rows do
-- not require their own Supabase Auth account.

alter table users drop constraint if exists users_id_fkey;
alter table users alter column id set default gen_random_uuid();
alter table users add column if not exists auth_user_id uuid unique references auth.users(id) on delete cascade;

update users
set auth_user_id = id
where auth_user_id is null
  and role <> 'learner';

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

drop policy if exists "users_select" on users;
drop policy if exists "users_insert" on users;
drop policy if exists "users_update" on users;

create policy "users_select"
  on users for select
  to authenticated
  using (
    public.current_user_role() = 'admin'
    or id = public.current_user_id()
    or (public.current_user_role() = 'learner' and id = public.current_user_id())
    or (public.current_user_role() = 'parent'
        and (id = public.current_user_id() or guardian_id = public.current_user_id()))
    or (public.current_user_role() = 'volunteer'
        and site_id = public.current_user_site_id()
        and (consent = true or created_by = public.current_user_id()))
  );

create policy "users_insert"
  on users for insert
  to authenticated
  with check (
    (public.current_user_role() = 'volunteer'
     and site_id = public.current_user_site_id()
     and role = 'learner'
     and auth_user_id is null
     and created_by = public.current_user_id())
    or public.current_user_role() = 'admin'
  );

create policy "users_update"
  on users for update
  to authenticated
  using (
    (public.current_user_role() = 'volunteer'
     and site_id = public.current_user_site_id()
     and role = 'learner')
    or id = public.current_user_id()
    or public.current_user_role() = 'admin'
  )
  with check (
    (public.current_user_role() = 'volunteer'
     and site_id = public.current_user_site_id()
     and role = 'learner'
     and auth_user_id is null)
    or id = public.current_user_id()
    or public.current_user_role() = 'admin'
  );

drop policy if exists "progress_select" on progress;
drop policy if exists "progress_insert" on progress;
drop policy if exists "progress_update" on progress;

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
