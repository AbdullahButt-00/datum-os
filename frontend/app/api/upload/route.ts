import { NextRequest, NextResponse } from "next/server";
import { callWorkflow } from "@/lib/n8n";
import { createClient } from "@/lib/supabase/server";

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
  const payload = { ...body, company_id: profile.company_id };

  const data = await callWorkflow("meetings/upload", payload);
  return NextResponse.json(data);
}
