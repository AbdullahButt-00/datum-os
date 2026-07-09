-- ============================================================================
-- DATUM — Sample data for schedule_items + crm_contacts
-- ============================================================================
-- Run AFTER 002_schedule_and_crm.sql. Looks up project_id / company_id by
-- project CODE, matched against the real codes in your `projects` table:
--   OUI-1857  1857 Queen St. W
--   OUI-AIDN  The Aiden
--   OUI-KING  King Road
--   OUI-CHMP  Champagne Centre
-- Safe to re-run (on conflict do nothing) once the unique index below exists.
-- ============================================================================

-- Prevent duplicate rows on re-run (name+project is a reasonable natural key
-- for this hand-seeded demo data)
create unique index if not exists uq_schedule_items_project_name on schedule_items(project_id, name);
create unique index if not exists uq_crm_contacts_project_name on crm_contacts(project_id, name);

-- ---------------------------------------------------------------------------
-- SCHEDULE — 1857 Queen St. W (OUI-1857)
-- ---------------------------------------------------------------------------
insert into schedule_items
  (company_id, project_id, category, name, sort_order, baseline_start, baseline_end, current_start, current_end, percent_done, status, detail)
select p.company_id, p.id, 'phase', v.name, v.sort_order, v.baseline_start::date, v.baseline_end::date, v.current_start::date, v.current_end::date, v.percent_done, v.status::schedule_status, v.detail
from projects p
join (values
  ('Pre-Design & Zoning', 1, '2026-01-05', '2026-02-20', '2026-01-05', '2026-02-10', 100, 'done', 'Zoning review complete, no variances required.'),
  ('Schematic Design', 2, '2026-02-15', '2026-03-25', '2026-02-12', '2026-03-20', 100, 'done', 'Owner approved massing option B.'),
  ('Planning Approvals — SPA / Rezoning', 3, '2026-04-01', '2026-08-15', '2026-04-05', '2026-09-10', 55, 'in_progress', 'Awaiting second-round city comments before resubmission.'),
  ('Design Development', 4, '2026-06-01', '2026-08-01', '2026-06-15', '2026-08-20', 20, 'in_progress', 'Held for structural transfer beam coordination.'),
  ('Construction Documents / Permit', 5, '2026-08-15', '2026-11-15', '2026-08-15', '2026-11-15', 0, 'pending', null),
  ('Tender', 6, '2027-01-15', '2027-02-15', '2027-01-15', '2027-02-15', 0, 'pending', null),
  ('Construction Administration', 7, '2027-02-15', '2027-06-15', '2027-02-15', '2027-06-15', 0, 'pending', null)
) as v(name, sort_order, baseline_start, baseline_end, current_start, current_end, percent_done, status, detail)
  on true
where p.code = 'OUI-1857'
on conflict (project_id, name) do nothing;

insert into schedule_items
  (company_id, project_id, category, name, sort_order, milestone_date, requires_signoff, status, detail)
select p.company_id, p.id, 'milestone', v.name, v.sort_order, v.milestone_date::date, v.requires_signoff, v.status::schedule_status, v.detail
from projects p
join (values
  ('SPA submitted', 3, '2026-04-05', false, 'done', 'Submitted to the city planning department.'),
  ('City comments', 3, '2026-06-20', true, 'pending', 'First-round comments expected back from the city.'),
  ('SPA resubmittal', 3, '2026-07-05', true, 'pending', 'Resubmission package due to the city.'),
  ('SPA approved', 3, '2026-08-15', true, 'pending', 'Target approval date.'),
  ('Permit', 5, '2026-11-15', true, 'pending', 'Building permit issuance target.')
) as v(name, sort_order, milestone_date, requires_signoff, status, detail)
  on true
where p.code = 'OUI-1857'
on conflict (project_id, name) do nothing;

-- ---------------------------------------------------------------------------
-- SCHEDULE — The Aiden (OUI-AIDN)
-- ---------------------------------------------------------------------------
insert into schedule_items
  (company_id, project_id, category, name, sort_order, baseline_start, baseline_end, current_start, current_end, percent_done, status, detail)
select p.company_id, p.id, 'phase', v.name, v.sort_order, v.baseline_start::date, v.baseline_end::date, v.current_start::date, v.current_end::date, v.percent_done, v.status::schedule_status, v.detail
from projects p
join (values
  ('Pre-Design & Zoning', 1, '2025-10-01', '2025-11-15', '2025-10-01', '2025-11-10', 100, 'done', 'Complete.'),
  ('Schematic Design', 2, '2025-11-10', '2026-01-10', '2025-11-10', '2026-01-05', 100, 'done', 'Design frozen at DD kickoff.'),
  ('Design Development', 3, '2026-01-10', '2026-04-15', '2026-01-10', '2026-06-24', 80, 'in_progress', 'DD set issuing to owner for review June 24.'),
  ('Construction Documents / Permit', 4, '2026-04-15', '2026-08-15', '2026-06-24', '2026-09-15', 5, 'in_progress', 'Structural transfer beam coordination at amenity level in progress.'),
  ('Tender', 5, '2026-09-01', '2026-10-01', '2026-09-15', '2026-10-15', 0, 'pending', null)
) as v(name, sort_order, baseline_start, baseline_end, current_start, current_end, percent_done, status, detail)
  on true
where p.code = 'OUI-AIDN'
on conflict (project_id, name) do nothing;

insert into schedule_items
  (company_id, project_id, category, name, sort_order, milestone_date, requires_signoff, status, detail)
select p.company_id, p.id, 'milestone', v.name, v.sort_order, v.milestone_date::date, v.requires_signoff, v.status::schedule_status, v.detail
from projects p
join (values
  ('Issue DD set', 3, '2026-06-24', true, 'pending', 'Owner design review of the DD package.')
) as v(name, sort_order, milestone_date, requires_signoff, status, detail)
  on true
where p.code = 'OUI-AIDN'
on conflict (project_id, name) do nothing;

-- ---------------------------------------------------------------------------
-- CRM CONTACTS — matches the relationship feed mockup
-- ---------------------------------------------------------------------------
insert into crm_contacts
  (company_id, project_id, name, role_title, kind, last_activity_date, last_activity_note, next_action, next_action_date)
select p.company_id, p.id, v.name, v.role_title, v.kind::contact_kind, v.last_activity_date::date, v.last_activity_note, v.next_action, v.next_action_date::date
from projects p
join (values
  ('OUI-AIDN', 'Harbour & Vine Group', 'Developer', 'org', '2026-06-18', 'DD design review', 'Issue DD set', '2026-06-24'),
  ('OUI-1857', 'Civita Planning', 'Land-use planner', 'org', '2026-06-19', 'Joined comment review', 'Transportation memo for parking rate', null),
  ('OUI-AIDN', 'Keystone Structural', 'Structural engineer', 'org', '2026-06-17', 'Grid coordination', 'Confirm transfer beam at amenity level', null),
  ('OUI-AIDN', 'Vector Mechanical', 'Mechanical engineer', 'org', '2026-06-16', 'ERV strategy', 'Awaiting load summary', null),
  ('OUI-CHMP', 'Trillium Civil', 'Civil engineer', 'org', '2026-06-12', 'Servicing kickoff', 'Civil backgrounds requested', '2026-06-26'),
  ('OUI-1857', 'City of Toronto — Planning', 'Planner (AHJ)', 'authority', '2026-06-16', 'First-round comments issued', 'Resubmission due', '2026-06-25'),
  ('OUI-KING', 'Town of King — Planning', 'AHJ', 'authority', '2026-06-08', 'Pre-con desk', 'Pre-consultation meeting', '2026-06-26')
) as v(code, name, role_title, kind, last_activity_date, last_activity_note, next_action, next_action_date)
  on v.code = p.code
on conflict (project_id, name) do nothing;
