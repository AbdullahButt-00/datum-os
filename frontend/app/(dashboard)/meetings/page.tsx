import Link from "next/link";
import { FilePlus2, ArrowRight, CheckCircle2, Pencil } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { DeleteButton } from "@/components/dashboard/delete-button";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function fmtDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default async function MeetingsPage() {
  const supabase = await createClient();
  const { data: meetings } = await supabase
    .from("meetings")
    .select("id,title,meeting_date,status,meeting_type,attendees,projects(name,code)")
    .order("meeting_date", { ascending: false });

  return (
    <>
      <Topbar title="Meetings" />
      <main className="p-8 max-w-[820px]">
        <p className="eyebrow mb-1">Meeting log</p>
        <h1 className="font-display font-semibold text-3xl tracking-tight text-ink">Meetings</h1>
        <p className="text-slate text-[14.5px] mt-2 max-w-[64ch]">
          Every meeting captured and closed. Open one to see its minutes, decisions and tasks — or run a new one through the engine.
        </p>

        <Link
          href="/meetings/upload"
          className="flex items-center justify-between w-full bg-ink text-white rounded-[11px] px-[18px] py-4 mt-5 hover:opacity-90 transition-opacity"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-[38px] h-[38px] rounded-[9px] bg-white/10 flex items-center justify-center shrink-0">
              <FilePlus2 size={18} />
            </div>
            <div>
              <div className="font-display font-semibold text-[15px]">New meeting</div>
              <div className="text-xs text-[#aab2bd] mt-0.5">Turn a transcript into minutes, decisions, tasks & an email</div>
            </div>
          </div>
          <ArrowRight size={18} />
        </Link>

        <p className="eyebrow mt-8 mb-3">Recent</p>
        <div className="border border-hairline rounded-[10px] overflow-hidden bg-white">
          {(!meetings || meetings.length === 0) && (
            <p className="text-sm text-slate p-4">No meetings yet — run your first one above.</p>
          )}
          {meetings?.map((m: any) => {
            const attendeeCount = Array.isArray(m.attendees) ? m.attendees.length : 0;
            return (
              <div key={m.id} className="flex items-center gap-3.5 px-4 py-3.5 border-b border-hairline2 last:border-0 group">
                <span className="font-mono text-xs text-slate w-12 shrink-0">{fmtDate(m.meeting_date)}</span>
                <Link href={`/meetings/${m.id}/edit`} className="flex-1 min-w-0">
                  <div className="text-[14px] font-medium truncate">{m.title}</div>
                  <div className="font-mono text-[10.5px] text-slate mt-0.5 truncate">
                    {m.projects?.code || m.projects?.name || "—"}
                    {m.meeting_type && ` · ${m.meeting_type}`}
                    {attendeeCount > 0 && ` · ${attendeeCount} attendee${attendeeCount === 1 ? "" : "s"}`}
                  </div>
                </Link>
                <div className="flex items-center gap-3 shrink-0">
                  {m.status === "processed" ? (
                    <CheckCircle2 size={16} className="text-healthy" />
                  ) : (
                    <span className="font-mono text-[9.5px] uppercase px-2 py-0.5 rounded-full border border-slate text-slate">{m.status.replace("_", " ")}</span>
                  )}
                  <Link href={`/meetings/${m.id}/edit`} className="text-slate hover:text-blueprint transition-colors" title="Edit meeting">
                    <Pencil size={14} />
                  </Link>
                  <DeleteButton endpoint={`/api/meetings/${m.id}`} confirmLabel="meeting" />
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
