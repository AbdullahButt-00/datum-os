"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Loader2, Mail, AlertTriangle, GitBranch, ListChecks, Calendar as CalendarIcon } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Project } from "@/lib/types";

const LOADING_MESSAGES = [
  "Reading the transcript…",
  "Pulling out the decisions…",
  "Assigning tasks and due dates…",
  "Checking the calendar…",
  "Drafting the follow-up email…",
];

export default function NewMeetingPage() {
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [transcript, setTranscript] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msgIndex, setMsgIndex] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch("/api/projects").then((r) => r.json()).then((d) => setProjects(Array.isArray(d) ? d : [])).catch(() => setProjects([]));
    return () => { if (timer.current) clearInterval(timer.current); };
  }, []);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setError(null);
    setMsgIndex(0);
    timer.current = setInterval(() => setMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length), 2200);
    try {
      const res = await fetch("/api/meetings/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectId, title, transcript }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Generation failed");
      setResult(json);
      setState("done");
    } catch (err: any) {
      setError(err.message);
      setState("error");
    } finally {
      if (timer.current) clearInterval(timer.current);
    }
  }

  function reset() {
    setState("idle");
    setResult(null);
    setError(null);
  }

  return (
    <>
      <Topbar title="New Meeting" />
      <main className="p-8 max-w-[820px]">
        <Link href="/meetings" className="inline-flex items-center gap-1.5 text-slate text-[13px] hover:text-ink mb-4">
          <ArrowLeft size={15} /> Meeting log
        </Link>

        {state !== "done" && (
          <>
            <p className="eyebrow mb-1">Live</p>
            <h1 className="font-display font-semibold text-3xl tracking-tight text-ink">New meeting</h1>
            <p className="text-slate text-[14.5px] mt-2 max-w-[64ch]">
              Paste a transcript or recap. DATUM returns minutes, a decision log, assigned tasks, calendar events,
              and a follow-up email — for real, using your actual project data.
            </p>

            <form onSubmit={generate} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Meeting title</label>
                  <input
                    required value={title} onChange={(e) => setTitle(e.target.value)}
                    placeholder="Weekly design review"
                    className="w-full rounded-sm border border-hairline bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blueprint/40"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Project</label>
                  <select
                    required value={projectId} onChange={(e) => setProjectId(e.target.value)}
                    className="w-full rounded-sm border border-hairline bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blueprint/40"
                  >
                    <option value="" disabled>Select a project...</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.code ? `${p.code} — ${p.name}` : p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Transcript</label>
                <textarea
                  required value={transcript} onChange={(e) => setTranscript(e.target.value)}
                  rows={12} spellCheck={false}
                  placeholder="Paste the raw meeting transcript here..."
                  className="w-full rounded-sm border border-hairline bg-white px-3 py-3 font-mono text-[12.5px] leading-relaxed outline-none focus:ring-2 focus:ring-blueprint/40 resize-y"
                />
              </div>

              {error && (
                <p className="text-sm text-risk bg-risk/5 border border-risk/30 rounded-md px-3 py-2">{error}</p>
              )}

              <div className="flex items-center gap-4">
                <Button type="submit" disabled={state === "loading" || projects.length === 0}>
                  {state === "loading" ? (
                    <><Loader2 size={16} className="animate-spin" /> {LOADING_MESSAGES[msgIndex]}</>
                  ) : (
                    <><Sparkles size={16} /> Generate documents</>
                  )}
                </Button>
                {projects.length === 0 && (
                  <p className="text-sm text-slate">No projects yet. <a href="/projects/new" className="text-blueprint underline">Create one first</a>.</p>
                )}
                {state === "loading" && (
                  <span className="text-xs text-slate">This calls the real AI pipeline — it can take 10–30 seconds.</span>
                )}
              </div>
            </form>
          </>
        )}

        {state === "done" && result && (
          <div className="animate-in fade-in">
            <div className="flex items-center gap-4 mb-5">
              <Button onClick={reset} className="!bg-transparent !text-ink border border-hairline hover:bg-paper2">
                <ArrowLeft size={15} /> New transcript
              </Button>
              <Link href={`/meetings/${result.meeting.id}/edit`} className="text-sm text-blueprint underline">View meeting record</Link>
            </div>

            <div className="border border-hairline rounded-[10px] bg-white p-5">
              <h3 className="font-display font-semibold text-[16px]">{result.meeting.title}</h3>
              <div className="font-mono text-[11.5px] text-slate mt-1 mb-3">
                {new Date(result.meeting.meeting_date).toLocaleDateString()}
              </div>
              <p className="text-[14px] leading-relaxed text-[#2a3240]">{result.minutes?.summary || "No summary generated."}</p>
            </div>

            <p className="eyebrow mt-7 mb-3 flex items-center gap-2"><GitBranch size={13} /> Decisions</p>
            <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
              {(!result.decisions || result.decisions.length === 0) && <p className="text-sm text-slate p-4">No decisions extracted from this transcript.</p>}
              {result.decisions?.map((d: any) => (
                <div key={d.id} className="grid grid-cols-[110px_1fr] gap-3.5 px-4 py-3 border-b border-hairline2 last:border-0">
                  <span className="font-mono text-[11px] text-risk font-medium">{d.reference_code || "—"}</span>
                  <span className="text-[13.5px] text-[#2a3240]">{d.decision}</span>
                </div>
              ))}
            </div>

            <p className="eyebrow mt-7 mb-3 flex items-center gap-2"><ListChecks size={13} /> Tasks — assigned</p>
            <div className="flex flex-col gap-px bg-hairline border border-hairline rounded-[10px] overflow-hidden">
              {(!result.tasks || result.tasks.length === 0) && <p className="text-sm text-slate p-4 bg-white">No tasks extracted from this transcript.</p>}
              {result.tasks?.map((t: any) => (
                <div key={t.id} className="flex gap-3 px-4 py-3 bg-white">
                  <span className="w-6 h-6 rounded-full bg-ink text-white flex items-center justify-center font-mono text-[9px] shrink-0">
                    {(t.owner?.full_name || "?").split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <div className="text-[14px] text-[#2a3240]">{t.title}</div>
                    <div className="font-mono text-[11.5px] text-slate mt-0.5">
                      {t.owner?.full_name || "Unassigned"}{t.due_date && ` · due ${t.due_date}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {result.events && result.events.length > 0 && (
              <>
                <p className="eyebrow mt-7 mb-3 flex items-center gap-2"><CalendarIcon size={13} /> Calendar events created</p>
                <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
                  {result.events.map((e: any) => (
                    <div key={e.id} className="flex gap-4 px-4 py-2.5 border-b border-hairline2 last:border-0">
                      <span className="font-mono text-xs text-slate">{new Date(e.start_time).toLocaleString()}</span>
                      <span className="text-[13.5px]">{e.title}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {result.minutes && (result.minutes.risks?.length > 0) && (
              <>
                <p className="eyebrow mt-7 mb-3 flex items-center gap-2"><AlertTriangle size={13} /> Risks flagged</p>
                <div className="space-y-2">
                  {result.minutes.risks.map((r: string, i: number) => (
                    <div key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-[#2a3240] bg-paper2 border border-hairline px-3.5 py-3 rounded-[9px]">
                      <AlertTriangle size={14} className="text-amber shrink-0 mt-0.5" /><span>{r}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {result.email && (
              <>
                <p className="eyebrow mt-7 mb-3 flex items-center gap-2"><Mail size={13} /> Client follow-up — drafted</p>
                <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
                  <div className="flex items-center gap-1.5 px-4 py-2.5 font-mono text-[11px] uppercase tracking-wide text-slate bg-paper2 border-b border-hairline2">
                    <Mail size={13} /> Draft — review before sending
                  </div>
                  <div className="px-4 py-4 text-[13.5px] leading-relaxed text-[#2a3240] whitespace-pre-wrap">
                    {result.email.subject && <p className="font-semibold mb-2">Subject: {result.email.subject}</p>}
                    {result.email.body}
                  </div>
                </div>
              </>
            )}

            {!result.email && (
              <p className="text-sm text-slate mt-7">No email draft was created for this meeting (check the Gmail integration if one was expected).</p>
            )}
          </div>
        )}
      </main>
    </>
  );
}
