"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

// useSearchParams() requires a Suspense boundary above it (Next.js build
// requirement for the app router) -- split into an outer page + inner form
// rather than making the whole page bail out of static rendering.
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const signOutReason = searchParams.get("reason");
  const signOutNotice =
    signOutReason === "idle"
      ? "You were signed out after a period of inactivity."
      : signOutReason === "reload"
        ? "You were signed out because the page was reloaded."
        : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen blueprint-bg flex items-center justify-center px-4">
      <Card className="w-full max-w-sm bg-white/80">
        <p className="eyebrow mb-1">Datum</p>
        <h1 className="font-display text-2xl mb-6">Sign in to your workspace</h1>
        {signOutNotice && (
          <p className="text-sm text-attention bg-amber/10 border border-amber/30 rounded-sm px-3 py-2 mb-4">
            {signOutNotice}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Email</label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@firm.com" />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Password</label>
            <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {error && <p className="text-sm text-risk">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
        <p className="text-xs text-slate mt-4 text-center">
          New here? <a href="/signup" className="text-line underline">Create a workspace</a>
        </p>
      </Card>
    </div>
  );
}
