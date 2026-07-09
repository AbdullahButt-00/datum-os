"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Project } from "@/lib/types";

export function EditProjectForm({ project }: { project: Project }) {
  const [name, setName] = useState(project.name);
  const [code, setCode] = useState(project.code || "");
  const [clientName, setClientName] = useState(project.client_name || "");
  const [status, setStatus] = useState(project.status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code, client_name: clientName, status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update project");
      router.push("/projects");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Project Name</label>
          <Input required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Project Code</label>
          <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        </div>
        <div>
          <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Client Name</label>
          <Input value={clientName} onChange={(e) => setClientName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Project["status"])}
            className="w-full rounded-sm border border-line/40 bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-line/50"
          >
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        {error && <p className="text-sm text-risk">{error}</p>}
        <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
      </form>
    </Card>
  );
}
