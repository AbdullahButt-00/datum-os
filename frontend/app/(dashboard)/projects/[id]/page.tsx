import Link from "next/link";
import { ArrowLeft, MapPin, Calendar, FileText, GitBranch, ListChecks, Mail } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

function fmtDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [
    { data: project },
    { data: tasks },
    { data: decisions },
    { data: events },
    { data: crmNotes },
    { data: meetings },
  ] = await Promise.all([
    supabase.from("projects").select("*,owner:users!owner_id(full_name)").eq("id", id).single(),
    supabase.from("tasks").select("id,title,owner_id,due_date,priority,status,owner:users!owner_id(full_name)").eq("project_id", id).order("due_date", { ascending: true }),
    supabase.from("decision_logs").select("id,reference_code,decision,rationale,decided_at").eq("project_id", id).order("decided_at", { ascending: false }),
    supabase.from("calendar_events").select("id,title,start_time,location").eq("project_id", id).order("start_time", { ascending: true }),
    supabase.from("crm_notes").select("id,client_name,note,owner_name,due_date").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("meetings").select("id,title,meeting_date,meeting_type").eq("project_id", id).order("meeting_date", { ascending: false }),
  ]);

  if (!project) notFound();

  const meta = (project.metadata as any) || {};

  return (
    <>
      <Topbar title={project.name} />
      <main className="p-8 max-w-[980px]">
        <Link href="/projects" className="inline-flex items-center gap-1.5 text-slate text-[13px] hover:text-ink mb-4">
          <ArrowLeft size={15} /> All projects
        </Link>

        <div className="flex justify-between items-start gap-4">
          <div>
            <span className="font-mono text-[11.5px] text-slate">{project.code}</span>
            <h1 className="font-display font-semibold text-3xl tracking-tight text-ink mt-1">{project.name}</h1>
            <div className="font-mono text-xs text-slate mt-2 flex items-center gap-1.5 flex-wrap">
              {meta.location && <><MapPin size={12} /> {meta.location} · </>}
              {meta.sector && <>{meta.sector} · </>}
              {meta.phase && <>{meta.phase} · </>}
              {project.owner?.full_name && <>Lead: {project.owner.full_name}</>}
            </div>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wide px-2.5 py-1 rounded-full border border-healthy text-healthy">{project.status}</span>
        </div>

        {project.description && <p className="text-[14px] text-[#3a4250] mt-4 max-w-[64ch]">{project.description}</p>}

        <p className="eyebrow mt-8 mb-3 flex items-center gap-2"><FileText size={13} /> Meetings ({meetings?.length || 0})</p>
        <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
          {(!meetings || meetings.length === 0) && <p className="text-sm text-slate p-4">No meetings logged for this project yet.</p>}
          {meetings?.map((m) => (
            <div key={m.id} className="flex items-center gap-4 px-4 py-2.5 border-b border-hairline2 last:border-0">
              <span className="font-mono text-xs text-slate w-16 shrink-0">{fmtDate(m.meeting_date)}</span>
              <span className="text-[13.5px] font-medium">{m.title}</span>
              {m.meeting_type && <span className="text-[11px] text-slate ml-auto">{m.meeting_type}</span>}
            </div>
          ))}
        </div>

        <p className="eyebrow mt-8 mb-3 flex items-center gap-2"><GitBranch size={13} /> Decisions ({decisions?.length || 0})</p>
        <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
          {(!decisions || decisions.length === 0) && <p className="text-sm text-slate p-4">No decisions logged for this project yet.</p>}
          {decisions?.map((d) => (
            <div key={d.id} className="grid grid-cols-[110px_1fr_70px] items-center gap-3.5 px-4 py-3 border-b border-hairline2 last:border-0">
              <span className="font-mono text-[11px] text-risk font-medium">{d.reference_code || "—"}</span>
              <span className="text-[13.5px] text-[#2a3240]">{d.decision}</span>
              <span className="font-mono text-[11px] text-slate text-right">{fmtDate(d.decided_at)}</span>
            </div>
          ))}
        </div>

        <p className="eyebrow mt-8 mb-3 flex items-center gap-2"><ListChecks size={13} /> Tasks ({tasks?.length || 0})</p>
        <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
          {(!tasks || tasks.length === 0) && <p className="text-sm text-slate p-4">No tasks yet for this project.</p>}
          {tasks?.map((t: any) => (
            <div key={t.id} className="flex items-center gap-4 px-4 py-2.5 border-b border-hairline2 last:border-0">
              <span className="text-[13.5px] flex-1">{t.title}</span>
              <span className="text-[12px] text-slate">{t.owner?.full_name || "Unassigned"}</span>
              {t.due_date && <span className="font-mono text-xs text-slate w-16 text-right">{fmtDate(t.due_date)}</span>}
              <span className="font-mono text-[9.5px] uppercase px-2 py-0.5 rounded-full border border-slate text-slate">{t.status.replace("_", " ")}</span>
            </div>
          ))}
        </div>

        <p className="eyebrow mt-8 mb-3 flex items-center gap-2"><Calendar size={13} /> Upcoming events ({events?.length || 0})</p>
        <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
          {(!events || events.length === 0) && <p className="text-sm text-slate p-4">No calendar events for this project yet.</p>}
          {events?.map((e) => (
            <div key={e.id} className="flex items-center gap-4 px-4 py-2.5 border-b border-hairline2 last:border-0">
              <span className="font-mono text-xs text-slate w-16 shrink-0">{fmtDate(e.start_time)}</span>
              <span className="text-[13.5px]">{e.title}</span>
              {e.location && <span className="text-[11px] text-slate ml-auto">{e.location}</span>}
            </div>
          ))}
        </div>

        {crmNotes && crmNotes.length > 0 && (
          <>
            <p className="eyebrow mt-8 mb-3 flex items-center gap-2"><Mail size={13} /> CRM notes ({crmNotes.length})</p>
            <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
              {crmNotes.map((c) => (
                <div key={c.id} className="flex items-center gap-4 px-4 py-2.5 border-b border-hairline2 last:border-0">
                  <span className="text-[12px] font-medium text-slate w-40 shrink-0 truncate">{c.client_name}</span>
                  <span className="text-[13px] flex-1">{c.note}</span>
                  <span className="text-[11px] text-slate">{c.owner_name || "—"}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
