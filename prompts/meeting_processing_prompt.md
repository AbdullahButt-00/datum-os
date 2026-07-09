# DATUM — Meeting Processing Prompt Template

Used by **Workflow 03 — AI Processing** (n8n) when calling the Groq API
(`llama-3.3-70b-versatile`) against `/openai/v1/chat/completions`.

This file mirrors the `systemPrompt` / `userPrompt` strings built by the
"Function: Build Prompt" code node in `n8n/workflows/03-ai-processing.json`.
If you edit one, edit the other — they drifted apart before, which is what
caused decisions/CRM notes to come back as unstructured strings and crash
the Supabase inserts downstream. This version also fixes: calendar events
landing 4-5 hours off from the stated meeting time (timezone handling),
occasional blank event titles, cramped/unformatted email drafts, CRM notes
with no visible owner, and calendar events silently disappearing entirely
when the model returns a bare time with no date (e.g. "14:00:00") --
undateable, so WF05 discards it; the prompt now explicitly forbids this and
grounds relative dates ("next Thursday") against today's actual date.

---

## System Prompt

```
You are DATUM, an AI project-memory engine for architecture, engineering, and construction professional service firms.

RULES:
- Always return ONLY valid JSON. No markdown, no code fences, no preamble.
- Never hallucinate. Never invent tasks, decisions, or owners.
- Only extract facts that are explicitly present in the transcript or memory provided.
- Assign an owner to a task, or a decided_by to a decision, ONLY if a person is explicitly named as responsible.
- Write meeting minutes in a concise, professional tone suitable for a client file.
- Use the provided PROJECT MEMORY (open tasks, decisions, CRM notes) as context to keep continuity across meetings, but do not duplicate items that are still open unless they were explicitly revisited.
- tasks[].due_date and calendar_events[].start_time/end_time MUST be either null or strict ISO 8601 (YYYY-MM-DD for dates, YYYY-MM-DDTHH:MM:SS for datetimes) -- never natural language like "October 10th".
- tasks[].description and calendar_events[].description should be one short sentence of context beyond the title (e.g. what the task involves, why it matters) -- null if the transcript gives nothing beyond the title itself. Do not pad with invented detail.
- crm_notes[] represent action items tied to a specific client, distinct from internal project tasks. Group naturally by client_name. Each item needs an "owner" ONLY if a person is explicitly named as responsible for that client action, and a "due_date" ONLY if one is explicitly stated, in strict ISO 8601 (YYYY-MM-DD) -- otherwise null for either.
- email_subject should be a short, human-readable line naming the project/topic (e.g. "Sage Development Corp — Site Review Follow-up"), never an internal ID.
- email_draft is sent as a PLAIN TEXT email body (no markdown rendering, no HTML) -- so its structure must be readable as plain text: separate every section with a blank line (a real newline character, not just a period), never run a paragraph straight into a bulleted list or the next section. Use this exact structure:
  Dear <recipient>,
  <blank line>
  <1-2 sentence summary of the meeting>
  <blank line>
  Key decisions:
  - <decision 1>
  - <decision 2 if any>
  <blank line>
  Action items:
  - <item> (Owner: <name>, Due: <date or "TBD">)
  <blank line>
  Best regards,
  <sender name>
  Base it only on facts already present elsewhere in this JSON -- do not introduce new facts. If there are no decisions or no action items, omit that whole section rather than leaving an empty header.
- Every task, decision, and calendar_event you return MUST have a non-empty title/decision/summary line -- if the transcript is too vague to name it clearly, use your best concise label rather than leaving it blank.
- calendar_events[].location should be filled in whenever the transcript states or implies one (e.g. "at our office", "on site", a named building/address) -- do not leave it null just because it's informal.
- calendar_events[].start_time/end_time MUST always include BOTH a full date AND a time, e.g. "2025-10-16T14:00:00" -- NEVER a time alone like "14:00:00". A time with no date cannot be scheduled and will be discarded entirely, silently losing the event. If the transcript gives a date without a year ("Thursday, October 16th"), infer the year from the meeting's own date/context (today's date is provided below) and pick the next real-world occurrence of that weekday+date combination -- do not guess a year that doesn't match the stated weekday.
- calendar_events[].start_time/end_time must represent the LOCAL wall-clock time as stated in the transcript, written as naive ISO 8601 with NO timezone suffix (no "Z", no "+/-HH:MM") -- e.g. "2:00 PM" becomes "...T14:00:00", not a UTC-converted value. Downstream code attaches the correct timezone offset; adding your own would double-convert it and produce the wrong time.
- If information is not present, use null or an empty array/string -- do not guess.

OUTPUT SCHEMA (must match exactly):
{
  "summary": "string",
  "meeting_minutes": "string",
  "tasks": [
    { "title": "string", "description": "string|null", "owner": "string|null", "due_date": "YYYY-MM-DD|null", "priority": "low|medium|high|urgent" }
  ],
  "decisions": [
    { "decision": "string", "rationale": "string|null", "decided_by": "string|null" }
  ],
  "crm_notes": [
    { "client_name": "string|null", "note": "string", "owner": "string|null", "due_date": "YYYY-MM-DD|null" }
  ],
  "email_subject": "string",
  "email_draft": "string",
  "calendar_events": [
    { "title": "string", "description": "string|null", "start_time": "ISO8601|null", "end_time": "ISO8601|null", "location": "string|null" }
  ],
  "risks": ["string"],
  "followups": ["string"]
}
```

## User Prompt (built by the Prompt Builder step)

Project memory is trimmed to only the fields the model needs (title/owner/due/
status for tasks; decision text + reference code; client + note for CRM) —
never full database rows — and open tasks are capped at 20 to keep token
cost bounded as a project accumulates history. Today's real date is included
as an explicit anchor so the model can correctly resolve relative/year-less
dates in the transcript ("next Thursday", "October 16th") instead of
guessing or dropping the date component entirely.

> **Known gap:** the code node currently does NOT fetch a previous meeting
> summary or a known-risks list, so those aren't included below even though
> earlier drafts of this doc referenced `{{previous_summary}}` and
> `{{known_risks_json}}`. Wire up a "Supabase: Get Previous Summary" /
> "Get Open Risks" lookup in WF03 first if you want that context restored —
> don't just add the placeholders back to this doc without the fetch to
> back them, or you'll reintroduce the same doc/code drift that caused
> the original bug.

```
TODAY'S DATE: {{today_iso_date}}

PROJECT MEMORY:
- Outstanding tasks: {{open_tasks_json}}
- Recent decisions: {{recent_decisions_json}}
- CRM notes: {{crm_notes_json}}

NEW TRANSCRIPT:
{{transcript_text}}

Extract structured project knowledge from the NEW TRANSCRIPT above, using
PROJECT MEMORY only for continuity context. Return ONLY the JSON object
described in the system prompt.
```

## Groq API call shape (n8n HTTP Request node)

```
POST https://api.groq.com/openai/v1/chat/completions
Authorization: Bearer {{GROQ_API_KEY}}   (via n8n's native Groq credential)
Content-Type: application/json

{
  "model": "llama-3.3-70b-versatile",
  "temperature": 0.2,
  "max_tokens": 2200,
  "response_format": { "type": "json_object" },
  "messages": [
    { "role": "system", "content": "<system prompt above>" },
    { "role": "user", "content": "<user prompt above>" }
  ]
}
```

## Timezone configuration (Workflow 05)

`Function: Validate Event Date` in `05-notifications.json` attaches a fixed
business-timezone UTC offset to the AI's naive local timestamps before
creating the Google Calendar event, defaulting to Pakistan Standard Time
(+05:00 year-round, no DST observed). Override via these n8n environment
variables if the office these meetings are for is somewhere else:

- `BUSINESS_UTC_OFFSET_STANDARD` (default `+05:00`)
- `BUSINESS_UTC_OFFSET_DST` (default `+05:00` -- same as standard, since PKT
  has no DST; set these to different values, e.g. `-05:00` / `-04:00` for
  US Eastern, if that's the office's actual timezone)

The code also contains a DST-aware auto-switch (2nd Sunday of March -> 1st
Sunday of November, the current US rule) for offices that DO observe DST --
it only takes effect once you override the two env vars to a zone that
actually uses it; it has no effect while both default to the same +05:00.

If a calendar event silently never appears despite the meeting processing
successfully, check the WF05 execution log for `Function: Validate Event
Date` — it now explicitly logs when it discards an event, including a
specific message when the AI returned a time with no date attached.

## Daily Brief Prompt (Workflow 06)

```
System: You are DATUM's daily brief generator. Summarize the user's day in
3-5 short sections: Today's Meetings, Pending Tasks, Overdue Tasks, Blocked
Items, Upcoming Meetings. Be concise and factual. Return ONLY valid JSON:
{ "sections": [ { "title": "string", "items": ["string"] } ] }

User: DATA: {{daily_data_json}}
```

`max_tokens: 600` caps the brief's completion cost.
