import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// SERVER-ONLY. Uses the service role key, which bypasses Row Level Security.
// Never import this in a client component or expose SUPABASE_SERVICE_ROLE_KEY
// to the browser. Used only for privileged operations like registration,
// where we need to create a company + user row before any session/RLS
// context exists yet.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
