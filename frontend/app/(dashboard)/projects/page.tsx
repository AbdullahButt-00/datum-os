import Link from "next/link";
import { Topbar } from "@/components/layout/topbar";
import { DeleteButton } from "@/components/dashboard/delete-button";
import { createClient } from "@/lib/supabase/server";
import { Plus, Pencil, MapPin, Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  active: "text-healthy border-healthy",
  planning: "text-slate border-slate",
  on_hold: "text-amber border-amber",
  completed: "text-healthy border-healthy",
  archived: "text-slate border-slate",
};

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data: projects } = await supabase
    .from("projects")
    .select("*,owner:users!owner_id(full_name)")
    .order("created_at", { ascending: false });

  const list = projects || [];

  return (
    <>
      <Topbar title="Projects" />
      <main className="p-8 max-w-[980px]">
        <div className="flex justify-between items-end gap-4 flex-wrap">
          <div>
            <p className="eyebrow mb-1">{list.length} active {list.length === 1 ? "project" : "projects"}</p>
            <h1 className="font-display font-semibold text-3xl tracking-tight text-ink">Projects</h1>
            <p className="text-slate text-[14.5px] mt-2 max-w-[60ch]">Your whole pipeline on one board — sector, lead, phase, and the next thing due.</p>
          </div>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 bg-ink text-white rounded-md px-4 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
          >
            <Plus size={15} /> New Project
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-3.5 mt-6">
          {list.map((p: any) => {
            const meta = p.metadata || {};
            return (
              <div key={p.id} className="flex flex-col gap-2 bg-white border border-hairline rounded-[10px] p-[17px] hover:shadow-md transition-shadow">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[11.5px] text-slate">{p.code || "—"}</span>
                  <span className={`font-mono text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border ${STATUS_STYLE[p.status] || "text-slate border-slate"}`}>
                    {p.status.replace("_", " ")}
                  </span>
                </div>
                <Link href={`/projects/${p.id}`} className="font-display font-semibold text-[17px] text-ink leading-tight hover:underline">
                  {p.name}
                </Link>
                <div className="flex gap-3.5 text-[11px] text-slate">
                  {meta.location && <span className="inline-flex items-center gap-1"><MapPin size={12} /> {meta.location}</span>}
                  {p.owner?.full_name && <span>{p.owner.full_name}</span>}
                </div>
                <p className="text-[13px] text-[#3a4250]">{meta.sector || p.client_name || "No client set"}</p>
                {meta.phase && <p className="text-[11px] text-slate font-mono">{meta.phase}</p>}
                <div className="flex items-center justify-between mt-1 pt-2.5 border-t border-hairline2 text-[11px] text-slate">
                  {p.end_date ? (
                    <span className="inline-flex items-center gap-1"><Calendar size={12} /> Due {new Date(p.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                  ) : <span />}
                  <div className="flex items-center gap-3">
                    <Link href={`/projects/${p.id}/edit`} className="text-slate hover:text-blueprint transition-colors" title="Edit project">
                      <Pencil size={14} />
                    </Link>
                    <DeleteButton endpoint={`/api/projects/${p.id}`} confirmLabel="project" />
                  </div>
                </div>
              </div>
            );
          })}
          {list.length === 0 && (
            <div className="col-span-full text-center py-14 border border-dashed border-hairline rounded-[10px] bg-paper2">
              <p className="text-slate text-sm">No projects yet. Create your first project to start capturing meetings.</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
