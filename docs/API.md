# DATUM — API Documentation

Base URL (frontend API layer): `http://localhost:3000/api`
Base URL (n8n automation layer): `http://localhost:5678/webhook`

The Next.js API layer (`/api/*`) handles auth/session and either queries
Supabase directly (read-heavy dashboard endpoints) or forwards to the
relevant n8n workflow (write/automation endpoints).

## Projects

Project CRUD is handled directly by the Next.js API layer against Supabase
(not routed through n8n) — it's simple, session-scoped CRUD with no external
service orchestration needed, so keeping it in Next.js means one less
network hop and one less thing that can silently fail.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/projects` | Create a project. `company_id` is derived from the logged-in user's session — never trust a client-supplied one. |
| `GET` | `/api/projects` | List all projects for the logged-in user's company |

`n8n/workflows/01-project-management.json` still exists and works standalone
(useful if you later want to sync projects from an external system like
ClickUp), but the frontend does not call it.

## Meetings

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/upload` → n8n `/meetings/upload` | Upload a transcript, creates the meeting + triggers AI processing |
| `POST` | `/api/process` → n8n `/meetings/process` | Manually re-trigger AI processing for a meeting |
| `GET` | `/api/dashboard` | Aggregated dashboard data (Supabase direct) |

### `POST /api/upload` body

```json
{
  "company_id": "uuid",
  "project_id": "uuid",
  "title": "Weekly design review",
  "transcript_text": "raw transcript text..."
}
```

Response:

```json
{ "success": true, "meeting_id": "uuid" }
```

## Tasks / Decisions / CRM / Calendar

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tasks` | All tasks, ordered by due date |
| `GET` | `/api/decisions` | Decision ledger, newest first |
| `GET` | `/api/crm` | CRM notes, newest first |
| `GET` | `/api/calendar` | Calendar events, chronological |
| `GET` | `/api/daily-brief` | Most recent daily brief for the current user |

## AI Processing Output Contract

Every meeting transcript sent to Groq must return exactly this JSON shape
(see `prompts/meeting_processing_prompt.md`):

```json
{
  "summary": "string",
  "meeting_minutes": "string",
  "tasks": [{ "title": "", "owner": null, "due_date": null, "priority": "medium" }],
  "decisions": [{ "decision": "", "rationale": "", "decided_by": null }],
  "crm_notes": [{ "client_name": null, "note": "" }],
  "email_draft": "string",
  "calendar_events": [{ "title": "", "start_time": null, "end_time": null, "location": null }],
  "risks": ["string"],
  "followups": ["string"]
}
```

Workflow 03 validates this shape before Workflow 04 persists it — any
missing required key throws and the meeting is marked `failed` rather than
silently storing partial data.

## Authentication

All `/api/*` routes run behind Supabase Auth session cookies (set via
`middleware.ts`). Requests without a valid session are redirected to
`/login` at the page level; API routes should additionally check
`supabase.auth.getUser()` before performing writes in a production build.

## Multi-tenancy

Every table carries a `company_id` foreign key, and Row Level Security
policies in `database/schema.sql` restrict all reads/writes to the
caller's own company via the `current_company_id()` helper function.
