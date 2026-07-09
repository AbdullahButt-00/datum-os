import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Projects are simple CRUD — written directly to Supabase from here rather
// than routed through n8n. n8n is reserved for the AI/automation pipeline
// (transcript → Groq → tasks/decisions/CRM → Gmail/Calendar), where multiple
// external services genuinely need to be orchestrated in sequence.

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("company_id")
    .eq("id", user.id)
    .single();

  if (profileError || !profile?.company_id) {
    return NextResponse.json(
      { error: "No company_id found for this user. Make sure a row exists in the users table for your account." },
      { status: 400 }
    );
  }

  const body = await req.json();

  if (!body.name || typeof body.name !== "string") {
    return NextResponse.json({ error: "Project name is required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("projects")
    .insert({
      company_id: profile.company_id,
      name: body.name,
      code: body.code || null,
      client_name: body.client_name || null,
      status: "planning",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
