import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getCompanyId(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("users").select("company_id").eq("id", user.id).single();
  return profile?.company_id || null;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const companyId = await getCompanyId(supabase);
  if (!companyId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json();
  const updates: Record<string, unknown> = {};
  for (const field of ["title", "meeting_date", "status", "meeting_ref", "meeting_type"]) {
    if (field in body) updates[field] = body[field];
  }

  const { data, error } = await supabase
    .from("meetings")
    .update(updates)
    .eq("id", id)
    .eq("company_id", companyId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const companyId = await getCompanyId(supabase);
  if (!companyId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  // Cascades to meeting_transcripts, meeting_minutes, and nulls the
  // meeting_id reference on any tasks/decisions/CRM notes/emails/calendar
  // events that came from this meeting (they aren't deleted, just orphaned
  // from this meeting per the schema's ON DELETE SET NULL on those FKs).
  const { error } = await supabase.from("meetings").delete().eq("id", id).eq("company_id", companyId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
