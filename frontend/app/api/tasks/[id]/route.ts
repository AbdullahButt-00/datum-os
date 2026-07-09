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
  for (const field of ["title", "description", "status", "priority", "due_date", "owner_id"]) {
    if (field in body) updates[field] = body[field];
  }
  // Marking a task completed also stamps completed_at, so "done" is
  // reversible (unmarking clears it) without losing when it was finished.
  if (updates.status === "completed") {
    updates.completed_at = new Date().toISOString();
  } else if ("status" in updates) {
    updates.completed_at = null;
  }

  const { data, error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", id)
    .eq("company_id", companyId) // belt-and-suspenders alongside RLS
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
