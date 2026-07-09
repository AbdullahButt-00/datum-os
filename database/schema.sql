-- ============================================================================
-- DATUM — AI Closed-Loop Project Operating System
-- Supabase PostgreSQL Schema
-- ============================================================================
-- Run in the Supabase SQL editor, or via `supabase db push`.
-- Idempotent: safe to re-run (uses IF NOT EXISTS / OR REPLACE where possible).
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================================
-- ENUM TYPES
-- ============================================================================

do $$ begin
  create type user_role as enum ('admin', 'project_manager', 'employee', 'client', 'viewer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type project_status as enum ('planning', 'active', 'on_hold', 'completed', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type task_status as enum ('open', 'in_progress', 'blocked', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type task_priority as enum ('low', 'medium', 'high', 'urgent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type meeting_status as enum ('scheduled', 'transcript_uploaded', 'processing', 'processed', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type email_status as enum ('draft', 'approved', 'sent', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type health_status as enum ('healthy', 'needs_attention', 'at_risk');
exception when duplicate_object then null; end $$;

do $$ begin
  create type notification_type as enum ('task_due', 'task_overdue', 'meeting_reminder', 'decision_made', 'daily_brief', 'system');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- COMPANIES  (tenant root)
-- ============================================================================
create table if not exists companies (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  logo_url text,
  timezone text not null default 'Asia/Karachi',
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- USERS  (mirrors auth.users, 1:1)
-- ============================================================================
create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role user_role not null default 'employee',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, email)
);
create index if not exists idx_users_company on users(company_id);

-- ============================================================================
-- PROJECTS
-- ============================================================================
create table if not exists projects (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  code text,
  client_name text,
  description text,
  status project_status not null default 'planning',
  owner_id uuid references users(id) on delete set null,
  start_date date,
  end_date date,
  budget numeric(14,2),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_projects_company on projects(company_id);
create index if not exists idx_projects_status on projects(status);

-- ============================================================================
-- MEETINGS
-- ============================================================================
create table if not exists meetings (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  meeting_ref text,
  meeting_type text,
  meeting_date timestamptz not null default now(),
  status meeting_status not null default 'scheduled',
  created_by uuid references users(id) on delete set null,
  attendees jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safety net: if `meetings` already existed from a prior run of this script,
-- CREATE TABLE IF NOT EXISTS above was a no-op and these columns were never
-- added. This makes the script safe to re-run on an existing database.
-- Must run BEFORE the indexes below, since they reference these columns.
alter table meetings add column if not exists meeting_ref text;
alter table meetings add column if not exists meeting_type text;

create index if not exists idx_meetings_company on meetings(company_id);
create index if not exists idx_meetings_project on meetings(project_id);
create index if not exists idx_meetings_date on meetings(meeting_date);
create index if not exists idx_meetings_ref on meetings(meeting_ref);

-- ============================================================================
-- MEETING TRANSCRIPTS
-- ============================================================================
create table if not exists meeting_transcripts (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  meeting_id uuid not null references meetings(id) on delete cascade,
  storage_path text not null,
  raw_text text,
  source text not null default 'upload',
  uploaded_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_transcripts_meeting on meeting_transcripts(meeting_id);

-- ============================================================================
-- MEETING MINUTES  (AI-generated, structured)
-- ============================================================================
create table if not exists meeting_minutes (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  meeting_id uuid not null references meetings(id) on delete cascade unique,
  summary text,
  minutes_text text,
  risks jsonb not null default '[]'::jsonb,
  followups jsonb not null default '[]'::jsonb,
  ai_model text,
  ai_raw_response jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_minutes_meeting on meeting_minutes(meeting_id);

-- ============================================================================
-- TASKS
-- ============================================================================
create table if not exists tasks (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  meeting_id uuid references meetings(id) on delete set null,
  title text not null,
  description text,
  owner_id uuid references users(id) on delete set null,
  status task_status not null default 'open',
  priority task_priority not null default 'medium',
  due_date date,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_tasks_company on tasks(company_id);
create index if not exists idx_tasks_project on tasks(project_id);
create index if not exists idx_tasks_status on tasks(status);
create index if not exists idx_tasks_due on tasks(due_date);

-- ============================================================================
-- DECISION LOGS
-- ============================================================================
create table if not exists decision_logs (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  meeting_id uuid references meetings(id) on delete set null,
  reference_code text,
  decision text not null,
  rationale text,
  decided_by uuid references users(id) on delete set null,
  decided_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Safety net: same reasoning as the meetings table above. Must run BEFORE
-- the index below.
alter table decision_logs add column if not exists reference_code text;

create index if not exists idx_decisions_project on decision_logs(project_id);
create index if not exists idx_decisions_ref on decision_logs(reference_code);

-- ============================================================================
-- CRM NOTES
-- ============================================================================
create table if not exists crm_notes (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  meeting_id uuid references meetings(id) on delete set null,
  client_name text,
  note text not null,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Safety net: same reasoning as the meetings/decision_logs tables above --
-- if crm_notes already existed from a prior run, CREATE TABLE IF NOT EXISTS
-- above was a no-op and these columns were never added.
--
-- owner is stored as plain TEXT, not a users(id) foreign key: CRM action
-- items are frequently owned by the CLIENT's own contact (e.g. "Fatima
-- Sheikh"), who has no row in the internal `users` table and never will.
-- Resolving against `users` made every client-owned action silently show
-- a blank owner -- the column exists to record who owns it, not to prove
-- they're an employee.
alter table crm_notes drop column if exists owner_id;
alter table crm_notes add column if not exists owner_name text;
alter table crm_notes add column if not exists due_date date;

create index if not exists idx_crm_project on crm_notes(project_id);

-- ============================================================================
-- EMAILS
-- ============================================================================
create table if not exists emails (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  meeting_id uuid references meetings(id) on delete set null,
  to_addresses jsonb not null default '[]'::jsonb,
  cc_addresses jsonb not null default '[]'::jsonb,
  subject text,
  body text,
  status email_status not null default 'draft',
  gmail_draft_id text,
  gmail_thread_id text,
  approved_by uuid references users(id) on delete set null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_emails_project on emails(project_id);
create index if not exists idx_emails_status on emails(status);

-- ============================================================================
-- CALENDAR EVENTS
-- ============================================================================
create table if not exists calendar_events (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  meeting_id uuid references meetings(id) on delete set null,
  title text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz,
  location text,
  google_event_id text,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_calendar_project on calendar_events(project_id);
create index if not exists idx_calendar_start on calendar_events(start_time);

-- ============================================================================
-- PROJECT HEALTH
-- ============================================================================
create table if not exists project_health (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  score numeric(5,2) not null default 100,
  status health_status not null default 'healthy',
  task_completion_rate numeric(5,2),
  overdue_task_count int not null default 0,
  open_risk_count int not null default 0,
  meeting_frequency_days numeric(6,2),
  calculated_at timestamptz not null default now()
);
create index if not exists idx_health_project on project_health(project_id);

-- ============================================================================
-- DAILY BRIEFS
-- ============================================================================
create table if not exists daily_briefs (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  brief_date date not null default current_date,
  content text,
  content_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (company_id, user_id, brief_date)
);
create index if not exists idx_briefs_user_date on daily_briefs(user_id, brief_date);

-- ============================================================================
-- ACTIVITY LOGS
-- ============================================================================
create table if not exists activity_logs (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  project_id uuid references projects(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_activity_company on activity_logs(company_id);
create index if not exists idx_activity_entity on activity_logs(entity_type, entity_id);

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================
create table if not exists notifications (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  type notification_type not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on notifications(user_id, is_read);

-- ============================================================================
-- ATTACHMENTS
-- ============================================================================
create table if not exists attachments (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  meeting_id uuid references meetings(id) on delete set null,
  task_id uuid references tasks(id) on delete set null,
  file_name text not null,
  storage_bucket text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint,
  uploaded_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_attachments_project on attachments(project_id);

-- ============================================================================
-- updated_at trigger helper
-- ============================================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare t text;
begin
  foreach t in array array['companies','users','projects','meetings','meeting_minutes',
    'tasks','emails','calendar_events'] loop
    execute format(
      'drop trigger if exists trg_set_updated_at on %I;
       create trigger trg_set_updated_at before update on %I
       for each row execute function set_updated_at();', t, t);
  end loop;
end $$;

-- ============================================================================
-- ROW LEVEL SECURITY  (company isolation)
-- ============================================================================
alter table companies enable row level security;
alter table users enable row level security;
alter table projects enable row level security;
alter table meetings enable row level security;
alter table meeting_transcripts enable row level security;
alter table meeting_minutes enable row level security;
alter table tasks enable row level security;
alter table decision_logs enable row level security;
alter table crm_notes enable row level security;
alter table emails enable row level security;
alter table calendar_events enable row level security;
alter table project_health enable row level security;
alter table daily_briefs enable row level security;
alter table activity_logs enable row level security;
alter table notifications enable row level security;
alter table attachments enable row level security;

-- Helper: current user's company_id
create or replace function current_company_id()
returns uuid as $$
  select company_id from users where id = auth.uid();
$$ language sql stable security definer;

-- Generic company-isolation policy applied per table
do $$
declare t text;
begin
  foreach t in array array['projects','meetings','meeting_transcripts','meeting_minutes',
    'tasks','decision_logs','crm_notes','emails','calendar_events','project_health',
    'daily_briefs','activity_logs','notifications','attachments'] loop
    execute format(
      'drop policy if exists company_isolation on %I;
       create policy company_isolation on %I
       for all using (company_id = current_company_id())
       with check (company_id = current_company_id());', t, t);
  end loop;
end $$;

drop policy if exists users_same_company on users;
create policy users_same_company on users
  for all using (company_id = current_company_id())
  with check (company_id = current_company_id());

drop policy if exists companies_self on companies;
create policy companies_self on companies
  for select using (id = current_company_id());

-- ============================================================================
-- End of schema
-- ============================================================================
