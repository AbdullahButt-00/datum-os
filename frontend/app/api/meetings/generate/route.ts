import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { callWorkflow } from "@/lib/n8n";

// Unlike /api/upload (which fires WF02 -> WF03 as fire-and-forget, since WF02's
// own chain doesn't wait for AI processing before responding), this route
// calls WF03's "meetings/process" webhook DIRECTLY. That webhook's own
// internal chain (Groq extraction -> WF04 database save -> WF05 calendar/
// email/notifications) runs synchronously before it responds -- so by the
// time this await resolves, every generated record already exists in
// Supabase and can be fetched immediately, giving a real "live generation"
// experience instead of a fire-and-forget upload + separate results page.
//
// This can genuinely take 10-30+ seconds (Groq call + several DB round
// trips + Google Calendar + Gmail). Make sure your hosting doesn't impose a
// short serverless function timeout, or this will get cut off mid-flight.
export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile } = await supabase.from("users").select("company_id").eq("id", user.id).single();
  if (!profile?.company_id) {
    return NextResponse.json({ error: "No company_id found for this user." }, { status: 400 });
  }

  const { project_id, title, transcript } = await req.json();
  if (!project_id || !transcript?.trim()) {
    return NextResponse.json({ error: "project_id and transcript are required." }, { status: 400 });
  }

  // 1. Create the meeting row.
  const { data: meeting, error: meetingError } = await supabase
    .from("meetings")
    .insert({
      company_id: profile.company_id,
      project_id,
      title: title?.trim() || "Untitled meeting",
      meeting_date: new Date().toISOString(),
      status: "processing",
      created_by: user.id,
    })
    .select()
    .single();
  if (meetingError || !meeting) {
    return NextResponse.json({ error: meetingError?.message || "Failed to create meeting" }, { status: 500 });
  }

  // 2. Store the transcript text directly (storage_path is required by the
  // schema but not actually read by WF03 -- it uses raw_text -- so this is
  // just a placeholder marker since we're not uploading to file storage here).
  const { error: transcriptError } = await supabase.from("meeting_transcripts").insert({
    company_id: profile.company_id,
    meeting_id: meeting.id,
    storage_path: `inline/${meeting.id}`,
    raw_text: transcript,
    source: "manual_entry",
    uploaded_by: user.id,
  });
  if (transcriptError) {
    return NextResponse.json({ error: transcriptError.message }, { status: 500 });
  }

  // 3. Trigger WF03 directly and wait for the ENTIRE pipeline to finish.
  try {
    await callWorkflow("meetings/process", { meeting_id: meeting.id });
  } catch (err: any) {
    return NextResponse.json({ error: `AI processing failed: ${err.message}`, meeting_id: meeting.id }, { status: 502 });
  }

  // 4. Fetch everything the pipeline just generated.
  const [
    { data: minutes },
    { data: decisions },
    { data: tasks },
    { data: crmNotes },
    { data: events },
    { data: email },
  ] = await Promise.all([
    supabase.from("meeting_minutes").select("*").eq("meeting_id", meeting.id).maybeSingle(),
    supabase.from("decision_logs").select("*,decided_by_user:users!decided_by(full_name)").eq("meeting_id", meeting.id),
    supabase.from("tasks").select("*,owner:users!owner_id(full_name)").eq("meeting_id", meeting.id),
    supabase.from("crm_notes").select("*").eq("meeting_id", meeting.id),
    supabase.from("calendar_events").select("*").eq("meeting_id", meeting.id),
    supabase.from("emails").select("*").eq("meeting_id", meeting.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  return NextResponse.json({ meeting, minutes, decisions, tasks, crmNotes, events, email });
}
