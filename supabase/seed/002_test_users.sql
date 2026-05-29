-- =============================================================================
-- Seed: Dev/test users — ONE PER ROLE
-- DO NOT run in production.
--
-- How to apply:
--   1. In Supabase Dashboard → Authentication → Users, create five auth users:
--        admin@vidya.test        (save the UUID: replace below)
--        volunteer@vidya.test    (save the UUID: replace below)
--        parent@vidya.test       (save the UUID: replace below)
--        learner@vidya.test      (save the UUID: replace below)
--        donor@vidya.test        (save the UUID: replace below)
--      All with password: Vidya1234! (change immediately in real testing)
--
--   2. Replace every placeholder UUID below with the actual auth.uid() values
--      Supabase assigned to those users.
--
--   3. Run this script in the SQL editor (connected as service_role so it can
--      bypass RLS for seeding).
-- =============================================================================

-- Stable UUIDs for a pilot region and site
insert into regions (id, name, state) values
  ('10000000-0000-0000-0000-000000000001', 'Pilot Region', 'Maharashtra')
on conflict (id) do nothing;

insert into sites (id, region_id, name) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Pilot Site A')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Insert one public.users row per test auth user.
-- Replace <admin-uuid>, <volunteer-uuid>, etc. with the real auth.uid() values.
-- ---------------------------------------------------------------------------

insert into users (id, name, role, site_id, language, consent) values
  ('<admin-uuid>',     'Test Admin',     'admin',     null,                                           'en', true),
  ('<volunteer-uuid>', 'Test Volunteer', 'volunteer', '20000000-0000-0000-0000-000000000001', 'en', true),
  ('<parent-uuid>',    'Test Parent',    'parent',    null,                                           'en', true),
  ('<donor-uuid>',     'Test Donor',     'donor',     null,                                           'en', true)
on conflict (id) do nothing;

-- Learner is linked to the parent (guardian_id) and has consent = true for testing.
-- In production, consent starts false until a guardian grants it.
insert into users (id, name, role, site_id, guardian_id, created_by, language, consent) values
  ('<learner-uuid>', 'Test Learner', 'learner',
   '20000000-0000-0000-0000-000000000001',
   '<parent-uuid>',
   '<volunteer-uuid>',
   'en', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- RLS smoke-test queries (run as each test user to verify scope)
-- ---------------------------------------------------------------------------
-- As volunteer@vidya.test:
--   select * from users;
--   -- Should see: Test Volunteer + Test Learner. NOT Test Admin, Parent, Donor.
--
-- As learner@vidya.test:
--   select * from users;
--   -- Should see: only Test Learner (themselves).
--
-- As parent@vidya.test:
--   select * from users;
--   -- Should see: Test Parent + Test Learner (their child).
--
-- As donor@vidya.test:
--   select * from users;
--   -- Should see: empty (no policy allows donor reads on users).
