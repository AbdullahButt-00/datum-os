# DATUM — Installation Guide

## 1. Prerequisites

- Node.js 20+
- Docker + Docker Compose (for n8n)
- A Supabase project (free tier is fine to start)
- A Groq API key (https://console.groq.com)
- A Google Cloud project with Gmail API + Calendar API enabled, OAuth client credentials

## 2. Clone and configure

```bash
cd datum
cp .env.example .env
```

Fill in `.env` with your own values:

- `GROQ_API_KEY` — from console.groq.com
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — from your Supabase project settings → API
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — same values, exposed to the frontend
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — from Google Cloud Console → Credentials
- `N8N_WEBHOOK_URL` — defaults to `http://localhost:5678`

> **Never commit `.env`.** Rotate any key that has ever been shared outside your team.

## 3. Set up the database

1. Open the Supabase SQL editor for your project.
2. Paste and run `database/schema.sql`.
3. Paste and run `database/seed.sql` — this creates your company (Sage
   Development Corp) and the 7 active Bridg Group projects (NB744, VIC542,
   WAT36, JOS140, HWY890, HAR87, RY1218) so you don't need to enter them by
   hand. Read the comment at the top — there's one manual step (linking your
   auth user's UUID) you do after your first login.
4. Create the storage buckets under Storage → New bucket:
   - `meeting-transcripts`
   - `meeting-recordings`
   - `documents`
   - `attachments`
   - `project-files`

## 4. Start n8n

```bash
docker compose up -d n8n
```

Open `http://localhost:5678`, create your n8n owner account, then:

1. Add credentials: Supabase (service role key), Groq (HTTP Header Auth: `Authorization: Bearer <key>`), Gmail OAuth2, Google Calendar OAuth2.
2. Import each workflow from `n8n/workflows/*.json` (Workflows → Import from File).
3. Activate each workflow.

## 5. Install and run the frontend

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000/signup` and create your workspace — this creates your Supabase Auth
user, a `companies` row, and a `users` row (role `admin`) in one step, so you no longer need to
touch the Supabase table editor to get started. `SUPABASE_SERVICE_ROLE_KEY` must be set in `.env`
for this to work (it's used server-side only, in `/api/auth/register`, and never sent to the browser).

If you ran `seed.sql` and want to attach your new login to the seeded Sage Development Corp
company instead of the fresh one created at signup, update your `users` row's `company_id` in
Supabase afterward.

## 6. Production deployment

- **Frontend** → Vercel (`vercel deploy`), set the same environment variables in the Vercel dashboard.
- **n8n** → Docker on a VPS/DigitalOcean droplet behind a reverse proxy with HTTPS; set `N8N_SECURE_COOKIE=true` once behind TLS.
- **Supabase** → already cloud-hosted; enable Row Level Security policies (included in `schema.sql`).
- **Google OAuth** → add your production redirect URI in the Google Cloud Console.

## 7. Rotating credentials

If any key was ever pasted into a chat, document, or shared screen, rotate it before going live:

- Groq: console.groq.com → API Keys → revoke + create new
- Supabase: Project Settings → API → reset service role key
- Google: Credentials → reset client secret
