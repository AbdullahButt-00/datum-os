"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Meeting } from "@/lib/types";

export function EditMeetingForm({ meeting }: { meeting: Meeting }) {
  const [title, setTitle] = useState(meeting.title);
  const [meetingDate, setMeetingDate] = useState(meeting.meeting_date?.slice(0, 16) || "");
  const [status, setStatus] = useState(meeting.status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/meetings/${meeting.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, meeting_date: meetingDate, status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update meeting");
      router.push("/meetings");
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
          <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Meeting Title</label>
          <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Meeting Date/Time</label>
          <Input type="datetime-local" required value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Meeting["status"])}
            className="w-full rounded-sm border border-line/40 bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-line/50"
          >
            <option value="scheduled">Scheduled</option>
            <option value="transcript_uploaded">Transcript Uploaded</option>
            <option value="processing">Processing</option>
            <option value="processed">Processed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        {error && <p className="text-sm text-risk">{error}</p>}
        <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
      </form>
    </Card>
  );
}
