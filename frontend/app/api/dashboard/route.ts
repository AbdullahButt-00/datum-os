import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const [{ data: projects }, { data: tasks }, { data: health }] = await Promise.all([
    supabase.from("projects").select("*").eq("status", "active"),
    supabase.from("tasks").select("*").neq("status", "completed"),
    supabase.from("project_health").select("*").order("calculated_at", { ascending: false }).limit(10),
  ]);
  return NextResponse.json({ projects, tasks, health });
}
