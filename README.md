# DATUM

**AI-Powered Closed-Loop Project Operating System**

> Capture once. Organize forever. Execute automatically.

DATUM turns every project meeting into structured, connected business knowledge — minutes, tasks, decisions, CRM notes, follow-up emails, and calendar events — then feeds it back as memory for the next meeting. Built for architecture, engineering, construction, and other project-based professional service firms.

![Tech Stack](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Tech Stack](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tech Stack](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase)
![Tech Stack](https://img.shields.io/badge/n8n-Automation-EA4B71?logo=n8n)
![Tech Stack](https://img.shields.io/badge/Groq-LLaMA_3.3-F55036)
![CI](https://github.com/<YOUR_GITHUB_USERNAME>/datum/actions/workflows/ci.yml/badge.svg)

---

## How It Works

```mermaid
flowchart LR
    A[Meeting] --> B[Transcript Upload]
    B --> C[Groq AI<br/>+ Project Memory]
    C --> D[Structured Output]
    D --> E[(Database)]
    E --> F[Minutes · Tasks · Decisions<br/>CRM · Emails · Calendar]
    F --> G[Dashboard]
    G --> H[Next Meeting]
    H --> I[Retrieve Memory]
    I --> C
```

Every meeting enriches a living project record. When a new transcript arrives, DATUM pulls open tasks, recent decisions, and CRM context from prior meetings, injects that into the Groq prompt, and produces structured output that persists back to Supabase — closing the loop for the next session.

---

## Architecture

DATUM is a three-layer system. The **Next.js 15 frontend** (`frontend/`) provides the authenticated dashboard, server components for read-heavy views, and API routes that either query Supabase directly or forward write/automation requests to n8n. **Supabase** handles authentication (email/password via `@supabase/ssr`), PostgreSQL storage with Row Level Security, and file storage for meeting transcripts. **n8n** (self-hosted via Docker) orchestrates the meeting pipeline: upload → AI processing → database persistence → notifications, plus scheduled jobs for daily briefs and project health scoring.

The **Project Memory Engine** is the core differentiator. Before calling Groq (`llama-3.3-70b-versatile`), Workflow 03 fetches the project's open tasks, recent decisions, CRM notes, and the new transcript via Supabase REST, then builds a prompt that explicitly instructs the model to maintain continuity without duplicating still-open items. Validated JSON output flows to Workflow 04, which resolves owner names to user IDs, persists minutes/tasks/decisions/CRM records, and triggers Workflow 05 for draft emails, calendar events, and in-app notifications — all human-in-the-loop before anything external sends.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js 15, React 18, TypeScript, TailwindCSS | Dashboard UI, API layer, auth middleware |
| Auth | Supabase Auth (`@supabase/ssr`) | Session cookies, signup with company provisioning |
| Database | Supabase PostgreSQL | Multi-tenant data store with RLS |
| Storage | Supabase Storage | Meeting transcripts, attachments, project files |
| Automation | n8n (Docker) | Webhook-driven pipeline + cron schedules |
| AI | Groq LLaMA 3.3 70B | Meeting extraction, daily brief generation |
| Integrations | Gmail API, Google Calendar API | Draft emails and calendar events (approval required) |

---

## Features

- **Meeting transcript upload & AI processing** — Upload raw text; n8n stores it and triggers the Groq pipeline automatically.
- **Project Memory Engine** — Prior meeting context (tasks, decisions, CRM) is retrieved and injected into every AI call for continuity.
- **Automated minute generation** — Professional meeting minutes written to `meeting_minutes` with summary, risks, and follow-ups.
- **Task extraction** — Tasks with owners, priorities, and due dates; owner names resolved to internal user IDs where possible.
- **Decision ledger** — Immutable-style decision log with rationale and `decided_by` attribution.
- **CRM note generation** — Client-scoped action items distinct from internal project tasks.
- **Draft email & calendar event creation** — Gmail drafts and Google Calendar events created for human review before send/publish.
- **Project health scoring** — Scheduled workflow calculates completion rates, overdue counts, and risk signals.
- **Daily briefs per user** — 8 AM cron generates personalized briefs from overdue tasks, meetings, and blockers.
- **In-app notification system** — Task due, meeting reminder, decision, and daily brief notifications in the dashboard.
- **Multi-tenant with Row Level Security** — Every table scoped by `company_id`; Postgres RLS enforces tenant isolation.
- **AI output validation** — Workflow 03 validates the JSON schema before Workflow 04 is allowed to persist anything.

---

## Project Structure

```
datum/
├── frontend/              Next.js 15 app — dashboard pages, API routes, Supabase clients
│   ├── app/               App Router pages (dashboard, meetings, tasks, CRM, etc.)
│   ├── components/        UI components (layout, dashboard widgets, task controls)
│   └── lib/               Supabase clients, n8n webhook helper, shared types
├── database/              PostgreSQL schema, seed data, and migrations
│   ├── schema.sql         Full Supabase schema + RLS policies
│   ├── seed.sql           Demo company and sample projects
│   └── migrations/        Incremental schema additions (schedule, CRM columns)
├── n8n/workflows/         Seven importable n8n workflow JSON files
├── prompts/               Groq prompt templates (mirrors WF03 code node)
├── docs/                  Installation guide and API reference
├── docker-compose.yml     n8n + frontend container definitions
├── .env.example           Environment variable template (copy to .env)
├── .github/workflows/     GitHub Actions CI pipeline
└── LICENSE                MIT License
```

---

## n8n Workflows

| # | Filename | Purpose |
|---|---|---|
| 01 | `01-project-management.json` | Standalone project create/list webhooks (frontend uses Next.js API instead) |
| 02 | `02-meeting-upload.json` | Receives transcript upload, creates meeting record, stores file, triggers AI |
| 03 | `03-ai-processing.json` | Fetches project memory + transcript, calls Groq, validates JSON output |
| 04 | `04-database-save.json` | Persists minutes, tasks, decisions, CRM notes; resolves owner names to UUIDs |
| 05 | `05-notifications.json` | Creates Gmail draft, Google Calendar events, and in-app notifications |
| 06 | `06-daily-brief.json` | Daily 8 AM cron — generates per-user briefs via Groq and stores in `daily_briefs` |
| 07 | `07-project-health.json` | Every 6 hours — calculates project health scores and writes to `project_health` |

Import all seven from `n8n/workflows/` after starting n8n. Activate each workflow before testing uploads.

---

## Database Schema

The schema in `database/schema.sql` defines a multi-tenant PostgreSQL database centered on `companies` as the tenant root. Every data table carries a `company_id` foreign key, and Row Level Security policies restrict all reads and writes to the caller's company via the `current_company_id()` helper function.

| Table | Purpose |
|---|---|
| `companies` | Tenant root — name, slug, timezone, settings |
| `users` | Mirrors `auth.users`; role (`admin`, `project_manager`, `employee`, etc.) |
| `projects` | Client projects with status, owner, dates, budget |
| `meetings` | Meeting records linked to projects; status tracks pipeline stage |
| `meeting_transcripts` | Raw transcript text and Supabase Storage path |
| `meeting_minutes` | AI-generated summary, minutes text, risks, follow-ups |
| `tasks` | Extracted action items with owner, priority, due date, status |
| `decision_logs` | Decision ledger with rationale and reference codes |
| `crm_notes` | Client-scoped notes with optional owner name and due date |
| `emails` | Draft/approved/sent email records with Gmail thread IDs |
| `calendar_events` | Scheduled events with Google Calendar sync IDs |
| `project_health` | Calculated health scores and status per project |
| `daily_briefs` | Per-user daily brief content (one row per user per day) |
| `notifications` | In-app notifications (task due, brief, decision, etc.) |
| `activity_logs` | Audit trail of entity actions |
| `attachments` | File metadata linked to projects, meetings, or tasks |

Run `database/schema.sql` in the Supabase SQL editor, then optionally `database/seed.sql` for demo data. See [`docs/INSTALLATION.md`](docs/INSTALLATION.md) for storage bucket setup.

---

## Getting Started

### Prerequisites

- Node.js 20+
- Docker + Docker Compose
- Supabase project (free tier works)
- Groq API key ([console.groq.com](https://console.groq.com))
- Google Cloud OAuth credentials (Gmail + Calendar APIs)

### Setup

1. **Clone and configure environment**
   ```bash
   git clone https://github.com/<YOUR_GITHUB_USERNAME>/datum.git
   cd datum
   cp .env.example .env
   ```
   Fill in all values in `.env` — see the [Environment Variables](#environment-variables) table below.

2. **Set up Supabase**
   - Run `database/schema.sql` in the SQL editor.
   - Optionally run `database/seed.sql` for demo projects.
   - Create storage buckets: `meeting-transcripts`, `meeting-recordings`, `documents`, `attachments`, `project-files`.

3. **Start n8n and import workflows**
   ```bash
   docker compose up -d n8n
   ```
   Open `http://localhost:5678`, add credentials (Supabase service role, Groq, Gmail OAuth2, Google Calendar OAuth2), import all files from `n8n/workflows/`, and activate each workflow.

4. **Run the frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Visit `http://localhost:3000/signup` to create your workspace (company + admin user in one step).

5. **Full stack via Docker Compose** (optional)
   ```bash
   docker compose up -d
   ```
   Starts both n8n (`:5678`) and the frontend (`:3000`).

For detailed production deployment steps, see [`docs/INSTALLATION.md`](docs/INSTALLATION.md).

---

## Environment Variables

> **Never commit `.env`.** Copy `.env.example` to `.env` and fill in your own values. Rotate any key that has ever been shared outside your team.

| Variable | Used By | Purpose |
|---|---|---|
| `GROQ_API_KEY` | n8n (WF03, WF06) | Groq API authentication |
| `GROQ_MODEL` | n8n | Model identifier (default: `llama-3.3-70b-versatile`) |
| `SUPABASE_URL` | n8n, frontend (server) | Supabase project URL |
| `SUPABASE_ANON_KEY` | frontend (server) | Supabase anon key for server-side reads |
| `SUPABASE_SERVICE_ROLE_KEY` | n8n, frontend (`/api/auth/register`) | Bypasses RLS for automation and signup provisioning |
| `NEXT_PUBLIC_SUPABASE_URL` | frontend (browser) | Supabase URL exposed to client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | frontend (browser) | Anon key exposed to client |
| `GOOGLE_CLIENT_ID` | n8n (WF05) | Gmail/Calendar OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | n8n (WF05) | Gmail/Calendar OAuth client secret |
| `GOOGLE_REDIRECT_URI` | n8n | OAuth callback (default: `http://localhost:5678/rest/oauth2-credential/callback`) |
| `N8N_WEBHOOK_URL` | frontend, docker-compose | Base URL for n8n webhook calls (default: `http://localhost:5678`) |
| `NEXT_PUBLIC_APP_URL` | frontend | Public app URL for links and redirects |
| `NEXTAUTH_SECRET` | frontend | Session signing secret |

---

## API Reference

The Next.js API layer (`/api/*`) handles authenticated reads against Supabase and forwards automation writes to n8n webhooks.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create company + admin user (requires service role key) |
| `GET/POST` | `/api/projects` | List and create projects |
| `POST` | `/api/upload` | Upload meeting transcript → triggers n8n WF02 |
| `POST` | `/api/process` | Re-trigger AI processing for a meeting → n8n WF03 |
| `GET` | `/api/tasks` | All tasks for the current company |
| `GET` | `/api/decisions` | Decision ledger |
| `GET` | `/api/crm` | CRM notes |
| `GET` | `/api/calendar` | Calendar events |
| `GET` | `/api/daily-brief` | Latest daily brief for the current user |
| `GET` | `/api/dashboard` | Aggregated dashboard metrics |

n8n webhooks are served at `{N8N_WEBHOOK_URL}/webhook/{path}` (e.g. `/meetings/upload`, `/meetings/process`).

See [`docs/API.md`](docs/API.md) for the full contract, request/response shapes, and AI output schema.

---

## Deployment

| Component | Recommended Host | Notes |
|---|---|---|
| Frontend | Vercel or Docker | Set all `NEXT_PUBLIC_*` and server env vars in the dashboard |
| n8n | Docker VPS (DigitalOcean, etc.) | Put behind HTTPS reverse proxy; set `N8N_SECURE_COOKIE=true` |
| Database | Supabase Cloud | RLS policies ship with `schema.sql` |
| Storage | Supabase Storage | Create buckets before first upload |
| Google OAuth | Google Cloud Console | Add production redirect URI for your n8n host |

See [`docs/INSTALLATION.md`](docs/INSTALLATION.md) §6 for production checklist and credential rotation guidance.

---

## Security

- **Multi-tenant RLS** — Every table is scoped by `company_id`; Postgres policies enforce isolation via `current_company_id()`.
- **Validated AI output** — Workflow 03 rejects malformed JSON before any database write; failed meetings are marked `failed`, not partially persisted.
- **Human-in-the-loop for external comms** — Emails are created as Gmail drafts; calendar events require review before publishing.
- **No hallucinated data** — Prompt rules forbid inventing tasks, owners, or decisions not explicitly present in the transcript or memory context.
- **Service role key server-only** — `SUPABASE_SERVICE_ROLE_KEY` is used in n8n and server-side API routes only; never exposed to the browser.

---

## Documentation

| Document | Description |
|---|---|
| [`docs/INSTALLATION.md`](docs/INSTALLATION.md) | Full setup, Supabase config, n8n credentials, production deployment |
| [`docs/API.md`](docs/API.md) | REST API routes, n8n webhooks, AI output contract |
| [`prompts/meeting_processing_prompt.md`](prompts/meeting_processing_prompt.md) | Groq system/user prompt templates (keep in sync with WF03) |

---

## License

MIT — see [`LICENSE`](LICENSE).
