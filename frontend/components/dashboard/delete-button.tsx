"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export function DeleteButton({ endpoint, confirmLabel }: { endpoint: string; confirmLabel: string }) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    setLoading(true);
    try {
      const res = await fetch(endpoint, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Delete failed");
      }
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs">
        <span className="text-risk">Delete {confirmLabel}?</span>
        <button onClick={handleDelete} disabled={loading} className="font-mono uppercase text-risk underline">
          {loading ? "..." : "Yes"}
        </button>
        <button onClick={() => setConfirming(false)} className="font-mono uppercase text-slate underline">
          No
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="text-slate hover:text-risk transition-colors"
      title={`Delete ${confirmLabel}`}
    >
      <Trash2 size={15} />
    </button>
  );
}
