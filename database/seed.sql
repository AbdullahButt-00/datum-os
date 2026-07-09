-- ============================================================================
-- DATUM — Seed Data: Sage Development Corp / Bridg Group Portfolio
-- ============================================================================
-- Run this AFTER schema.sql. Safe to re-run (uses ON CONFLICT DO NOTHING).
--
-- IMPORTANT — one manual step required:
-- After you sign up / log in once via Supabase Auth (the /login page), find
-- your auth user's UUID in Supabase → Authentication → Users, then replace
-- 'YOUR_AUTH_USER_UUID_HERE' below and re-run just that one INSERT.
-- Until you do that, you won't have a `users` row and uploads will 400.
-- ============================================================================

-- --- Company ------------------------------------------------------------
insert into companies (id, name, slug, timezone)
values ('11111111-1111-1111-1111-111111111111', 'Sage Development Corp', 'sage-development', 'America/Toronto')
on conflict (id) do nothing;

-- --- Your user (edit the UUID, then run this block alone) ---------------
-- insert into users (id, company_id, email, full_name, role)
-- values (
--   'YOUR_AUTH_USER_UUID_HERE',
--   '11111111-1111-1111-1111-111111111111',
--   'sajid@sagedev.ca',
--   'Sajid Rehmatullah',
--   'admin'
-- )
-- on conflict (id) do nothing;

-- --- The 7 active Bridg Group projects -----------------------------------
insert into projects (id, company_id, name, code, client_name, status)
values
  ('a0000000-0000-0000-0000-0000000000b7', '11111111-1111-1111-1111-111111111111', '744 Lakeshore Drive, North Bay', 'NB744', 'The Bridg Group', 'active'),
  ('a0000000-0000-0000-0000-0000000000c5', '11111111-1111-1111-1111-111111111111', '542-544 Victoria Street, Kingston', 'VIC542', 'The Bridg Group', 'active'),
  ('a0000000-0000-0000-0000-0000000000d3', '11111111-1111-1111-1111-111111111111', '36 Waterman, Bobcaygeon', 'WAT36', 'The Bridg Group', 'active'),
  ('a0000000-0000-0000-0000-0000000000e1', '11111111-1111-1111-1111-111111111111', '140 Joseph Street, Kingston', 'JOS140', 'The Bridg Group', 'active'),
  ('a0000000-0000-0000-0000-0000000000f2', '11111111-1111-1111-1111-111111111111', '890 Highway 17, Wahnapitae', 'HWY890', 'The Bridg Group', 'active'),
  ('a0000000-0000-0000-0000-0000000000a8', '11111111-1111-1111-1111-111111111111', '87 Harmony Road South, Oshawa', 'HAR87', 'The Bridg Group', 'active'),
  ('a0000000-0000-0000-0000-0000000000b2', '11111111-1111-1111-1111-111111111111', '1218 Royal York Road, Toronto', 'RY1218', 'The Bridg Group', 'active')
on conflict (id) do nothing;

-- Note: this seeds companies + projects only. Tasks, decisions, and CRM
-- notes are intentionally NOT bulk-imported here — those should flow through
-- the normal transcript → AI pipeline so the pipeline itself gets tested,
-- rather than backfilling history directly into the tables.
