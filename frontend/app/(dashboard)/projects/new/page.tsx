"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function NewProjectPage() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [clientName, setClientName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code, client_name: clientName }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create project");
      router.push("/projects");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Topbar title="New Project" />
      <main className="p-8 max-w-lg">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Project Name</label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="744 Lakeshore Drive, North Bay" />
            </div>
            <div>
              <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Project Code (optional)</label>
              <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="NB744" />
            </div>
            <div>
              <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Client Name (optional)</label>
              <Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="The Bridg Group" />
            </div>
            {error && <p className="text-sm text-risk">{error}</p>}
            <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Project"}</Button>
          </form>
        </Card>
      </main>
    </>
  );
}
