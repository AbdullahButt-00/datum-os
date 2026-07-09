import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Creates a brand-new company and its founding admin user together, in one
// request. Uses the admin (service-role) client because at this point there
// is no session/RLS context yet -- we're creating the very first row that
// everything else will be scoped to.
export async function POST(req: NextRequest) {
  const { company_name, full_name, email, password } = await req.json();

  if (!company_name?.trim() || !full_name?.trim() || !email?.trim() || !password) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const admin = createAdminClient();

  // 1. Create the company.
  const slug = company_name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const { data: company, error: companyError } = await admin
    .from("companies")
    .insert({ name: company_name.trim(), slug: `${slug}-${Date.now().toString(36)}` })
    .select()
    .single();
  if (companyError || !company) {
    return NextResponse.json({ error: companyError?.message || "Failed to create company" }, { status: 500 });
  }

  // 2. Create the auth user.
  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true,
  });
  if (authError || !authUser?.user) {
    // Roll back the company row so a failed signup doesn't leave an orphan company.
    await admin.from("companies").delete().eq("id", company.id);
    return NextResponse.json({ error: authError?.message || "Failed to create account" }, { status: 400 });
  }

  // 3. Create the matching public.users row as the company's founding admin.
  const { error: profileError } = await admin.from("users").insert({
    id: authUser.user.id,
    company_id: company.id,
    email: email.trim(),
    full_name: full_name.trim(),
    role: "admin",
  });
  if (profileError) {
    await admin.auth.admin.deleteUser(authUser.user.id);
    await admin.from("companies").delete().eq("id", company.id);
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
