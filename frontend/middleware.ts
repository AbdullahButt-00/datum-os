import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Standard auth gate: any request to a page (not an API route, matched below)
// with no valid session gets redirected to /login. Real accounts are created
// via /signup (see app/api/auth/register/route.ts), which creates a company
// and its founding admin user together.
//
// NOTE: an earlier version of this file auto-signed every visitor in as a
// fixed demo account (rod@onespaceunlimited.com) to make viewing the pitch
// demo frictionless without a real login step. That's fine for a one-off
// demo walkthrough, but wrong as the default for a real multi-tenant app --
// restored real auth-gating here. If you want the frictionless demo
// behavior back for a specific showcase deployment, wire the same
// signInWithPassword shortcut back in behind an explicit env flag rather
// than making it the silent default again.
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: any) {
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const isAuthPage = request.nextUrl.pathname === "/login" || request.nextUrl.pathname === "/signup";

  if (!user && !isAuthPage) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
