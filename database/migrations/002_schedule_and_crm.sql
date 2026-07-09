-- ============================================================================
-- DATUM — Migration 002: Schedule (baseline vs current) + CRM contact feed
-- ============================================================================
-- Run in the Supabase SQL editor, or via `supabase db push`, AFTER schema.sql.
-- Idempotent: safe to re-run.
-- ============================================================================

-- ============================================================================
-- SCHEDULE ITEMS
-- One row per phase (a Gantt bar with baseline + current dates) or per
-- milestone (a single date, diamond marker). `category` picks which shape
-- of row it is; phase-only columns are simply null on milestone rows.
-- ============================================================================
do $$ begin
  create type schedule_category as enum ('phase', 'milestone');
exception when duplicate_object then null; end $$;

do $$ begin
  create type schedule_status as enum ('pending', 'in_progress', 'done');
exception when duplicate_object then null; end $$;

create table if not exists schedule_items (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  category schedule_category not null default 'phase',
  name text not null,
  sort_order int not null default 0,

  -- phase rows
  baseline_start date,
  baseline_end date,
  current_start date,
  current_end date,
  percent_done int not null default 0,
  status schedule_status not null default 'pending',

  -- milestone rows
  milestone_date date,
  requires_signoff boolean not null default false,

  -- shown in the detail panel when a row is selected
  detail text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_schedule_items_project on schedule_items(project_id, sort_order);

-- ============================================================================
-- CRM CONTACTS
-- One row per relationship/consultant per project, rendered as a feed card:
-- who they are, their role, the project, the last thing that happened, and
-- what's next. This sits alongside crm_notes (raw action items) — contacts
-- is the "who + relationship status" layer, crm_notes is the "action" layer.
-- ============================================================================
do $$ begin
  create type contact_kind as enum ('org', 'person', 'authority');
exception when duplicate_object then null; end $$;

create table if not exists crm_contacts (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  role_title text,               -- e.g. "Developer", "Land-use planner", "AHJ"
  kind contact_kind not null default 'person',

  last_activity_date date,
  last_activity_note text,       -- e.g. "Joined comment review"

  next_action text,              -- e.g. "Transportation memo for parking rate"
  next_action_date date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_crm_contacts_project on crm_contacts(project_id);
create index if not exists idx_crm_contacts_next_date on crm_contacts(next_action_date);

-- ============================================================================
-- ROW LEVEL SECURITY  (same company-isolation pattern as schema.sql)
-- ============================================================================
alter table schedule_items enable row level security;
alter table crm_contacts enable row level security;

drop policy if exists company_isolation on schedule_items;
create policy company_isolation on schedule_items
  for all using (company_id = current_company_id())
  with check (company_id = current_company_id());

drop policy if exists company_isolation on crm_contacts;
create policy company_isolation on crm_contacts
  for all using (company_id = current_company_id())
  with check (company_id = current_company_id());
