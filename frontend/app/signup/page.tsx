"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function SignupPage() {
  const [companyName, setCompanyName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_name: companyName, full_name: fullName, email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Registration failed");

      // Registration created the account server-side; sign in client-side
      // now so the browser gets a real session/cookies.
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen blueprint-bg flex items-center justify-center px-4">
      <Card className="w-full max-w-sm bg-white/80">
        <p className="eyebrow mb-1">Datum</p>
        <h1 className="font-display text-2xl mb-6">Create your workspace</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Company name</label>
            <Input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Your firm" />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Your name</label>
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Smith" />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Email</label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@firm.com" />
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Password</label>
            <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>
          {error && <p className="text-sm text-risk">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating workspace..." : "Create workspace"}
          </Button>
        </form>
        <p className="text-xs text-slate mt-4 text-center">
          Already have an account? <a href="/login" className="text-line underline">Sign in</a>
        </p>
      </Card>
    </div>
  );
}
