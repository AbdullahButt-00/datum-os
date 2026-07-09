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
  for (const field of ["name", "code", "client_name", "status", "start_date", "end_date"]) {
    if (field in body) updates[field] = body[field];
  }

  const { data, error } = await supabase
    .from("projects")
    .update(updates)
    .eq("id", id)
    .eq("company_id", companyId) // belt-and-suspenders alongside RLS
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

  // Deleting a project cascades to its meetings, tasks, decisions, CRM notes,
  // emails, and calendar events per the schema's ON DELETE CASCADE. This is
  // permanent — there is no undo.
  const { error } = await supabase.from("projects").delete().eq("id", id).eq("company_id", companyId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
