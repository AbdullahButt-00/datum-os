"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function TaskStatusButton({ taskId, status }: { taskId: string; status: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isDone = status === "completed";

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // Toggling back to "open" un-completes it -- lets someone recover
        // from an accidental click rather than being stuck.
        body: JSON.stringify({ status: isDone ? "open" : "completed" }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Update failed");
      }
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="inline-flex items-center gap-1.5 disabled:opacity-50"
      title={isDone ? "Mark as not done" : "Mark as done"}
    >
      <Badge status={status}>{status.replace("_", " ")}</Badge>
      {isDone ? (
        <Undo2 size={14} className="text-slate hover:text-ink transition-colors" />
      ) : (
        <Check size={14} className="text-slate hover:text-healthy transition-colors" />
      )}
    </button>
  );
}
