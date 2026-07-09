import Link from "next/link";
import { Sparkles, ArrowRight, MapPin } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function daysUntil(dateStr: string) {
  const ms = new Date(dateStr).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  return Math.round(ms / 86400000);
}
function whenPhrase(n: number) {
  if (n < 0) return `${Math.abs(n)}d overdue`;
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  return `in ${n}d`;
}
function fmtDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    { data: projects },
    { data: openTasks },
    { data: upcomingEvents },
    { count: decisionsThisMonth },
    { count: meetingsThisMonth },
  ] = await Promise.all([
    supabase.from("projects").select("id,name,code,client_name,metadata,owner_id").eq("status", "active"),
    supabase.from("tasks").select("id,project_id,title,due_date,status").neq("status", "completed"),
    supabase.from("calendar_events").select("id,project_id,title,start_time,location").gte("start_time", new Date().toISOString()).order("start_time", { ascending: true }).limit(20),
    supabase.from("decision_logs").select("id", { count: "exact", head: true }).gte("decided_at", new Date(new Date().setDate(1)).toISOString()),
    supabase.from("meetings").select("id", { count: "exact", head: true }).gte("meeting_date", new Date(new Date().setDate(1)).toISOString()),
  ]);

  const allProjects = projects || [];
  const tasks = openTasks || [];
  const events = upcomingEvents || [];

  const overdueByProject = new Map<string, number>();
  let overdueTotal = 0;
  for (const t of tasks) {
    if (t.due_date && daysUntil(t.due_date) < 0) {
      overdueTotal++;
      overdueByProject.set(t.project_id, (overdueByProject.get(t.project_id) || 0) + 1);
    }
  }

  const nextEventByProject = new Map<string, { title: string; start_time: string }>();
  for (const e of events) {
    if (!nextEventByProject.has(e.project_id)) nextEventByProject.set(e.project_id, e);
  }

  const hotProjects = allProjects.filter((p) => (overdueByProject.get(p.id) || 0) > 0);
  const quietProjects = allProjects.filter((p) => !(overdueByProject.get(p.id) || 0));
  const startHere = events[0];
  const startHereProject = startHere ? allProjects.find((p) => p.id === startHere.project_id) : null;

  const roi = [
    [String(meetingsThisMonth ?? 0), "meetings processed this month"],
    [String(decisionsThisMonth ?? 0), "decisions logged this month"],
    [String(allProjects.length), "active projects"],
    [String(overdueTotal), "overdue tasks"],
  ];

  return (
    <>
      <Topbar title="Dashboard" />
      <main className="p-8 max-w-[980px]">
        <p className="eyebrow mb-1">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
        <h1 className="font-display font-semibold text-3xl tracking-tight text-ink">Daily brief</h1>
        <p className="text-slate text-[14.5px] mt-2 max-w-[64ch]">Where every project stands and what needs you today.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-hairline border border-hairline rounded-[10px] overflow-hidden mt-6">
          {roi.map(([n, l]) => (
            <div key={l} className="bg-white p-[18px]">
              <div className="font-display font-semibold text-2xl text-ink">{n}</div>
              <div className="text-[11.5px] text-slate mt-1 leading-snug">{l}</div>
            </div>
          ))}
        </div>

        {startHere && startHereProject && (
          <div className="mt-6 border border-risk rounded-[10px] bg-risk/[0.04] px-[18px] py-4">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-risk font-medium">
              <Sparkles size={14} /> Start here
            </div>
            <div className="mt-1.5 text-[14.5px] text-ink">
              <Link href={`/projects/${startHereProject.id}`} className="font-semibold underline">{startHereProject.name}</Link>
              {" "}has <strong>{startHere.title}</strong> coming up {whenPhrase(daysUntil(startHere.start_time))} ({fmtDate(startHere.start_time)}) — the nearest deadline across the studio.
            </div>
          </div>
        )}

        {hotProjects.length > 0 && (
          <>
            <p className="eyebrow mt-8 mb-3">Needs you today</p>
            <div className="grid md:grid-cols-2 gap-3.5">
              {hotProjects.map((p) => {
                const overdueCount = overdueByProject.get(p.id) || 0;
                const nextEvent = nextEventByProject.get(p.id);
                return (
                  <Link
                    href={`/projects/${p.id}`}
                    key={p.id}
                    className="flex flex-col gap-2 bg-white border border-hairline border-l-2 border-l-risk rounded-[10px] p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-center gap-2.5">
                      <span className="font-mono text-[11.5px] text-slate">{p.code}</span>
                      <span className="font-mono text-[11px] font-medium text-risk">{overdueCount} overdue</span>
                    </div>
                    <div className="font-display font-semibold text-[17px] text-ink">{p.name}</div>
                    <div className="text-[12.5px] text-[#3a4250]">
                      {overdueCount} task{overdueCount === 1 ? "" : "s"} overdue.
                      {nextEvent && ` Next: ${nextEvent.title} — ${fmtDate(nextEvent.start_time)}.`}
                    </div>
                    <div className="flex justify-between items-center mt-auto pt-1.5 text-slate text-[11px]">
                      <span>{p.client_name || "Internal"}</span>
                      <ArrowRight size={16} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}

        <p className="eyebrow mt-8 mb-3">This week</p>
        <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
          {events.filter((e) => daysUntil(e.start_time) <= 7).length === 0 && (
            <p className="text-sm text-slate p-4">No deadlines in the next 7 days.</p>
          )}
          {events.filter((e) => daysUntil(e.start_time) <= 7).map((e) => {
            const proj = allProjects.find((p) => p.id === e.project_id);
            const n = daysUntil(e.start_time);
            return (
              <div key={e.id} className="grid grid-cols-[70px_1.4fr_1.6fr_70px] items-center gap-3 px-4 py-2.5 border-b border-hairline2 last:border-0">
                <span className="font-mono text-xs font-medium">{fmtDate(e.start_time)}</span>
                <span className="text-[13.5px] font-medium truncate">{proj?.name || "—"}</span>
                <span className="text-[13px] text-slate truncate">{e.title}</span>
                <span className={`font-mono text-xs text-right font-medium ${n <= 3 ? "text-risk" : "text-slate"}`}>{whenPhrase(n)}</span>
              </div>
            );
          })}
        </div>

        <p className="eyebrow mt-8 mb-3">On track — no action needed today</p>
        <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
          {quietProjects.length === 0 && <p className="text-sm text-slate p-4">Every active project needs attention right now.</p>}
          {quietProjects.map((p) => (
            <Link
              href={`/projects/${p.id}`}
              key={p.id}
              className="flex items-center gap-3 px-4 py-2.5 border-b border-hairline2 last:border-0 hover:bg-paper2 transition-colors"
            >
              <span className="w-[7px] h-[7px] rounded-full bg-healthy shrink-0" />
              <span className="font-mono text-[11.5px] text-slate w-20 shrink-0">{p.code}</span>
              <span className="text-[13.5px] font-medium w-44 shrink-0 truncate">{p.name}</span>
              <span className="text-[12.5px] text-slate truncate flex items-center gap-1">
                <MapPin size={11} /> {(p.metadata as any)?.phase || "In progress"}
              </span>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
