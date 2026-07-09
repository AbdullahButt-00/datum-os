import Link from "next/link";
import { clsx } from "clsx";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { ScheduleGantt } from "@/components/schedule/schedule-gantt";
import { createClient } from "@/lib/supabase/server";
import type { ScheduleItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project: projectParam } = await searchParams;
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("id,name")
    .order("created_at", { ascending: false });

  const list = projects || [];
  const activeProjectId = projectParam || list[0]?.id;

  const { data: items } = activeProjectId
    ? await supabase
        .from("schedule_items")
        .select("*")
        .eq("project_id", activeProjectId)
        .order("sort_order", { ascending: true })
    : { data: [] as ScheduleItem[] };

  return (
    <>
      <Topbar title="Schedule" />
      <main className="p-8 space-y-5">
        <div>
          <p className="eyebrow mb-1">Schedule · Baseline vs Current</p>
          <h1 className="font-display text-2xl text-ink">Schedule</h1>
          <p className="text-slate text-[14.5px] mt-2 max-w-[70ch]">
            Design phases, approval milestones, and consultant coordination on one timeline — baseline
            against where the project actually sits today. One schedule per project; drift is visible the
            moment it happens.
          </p>
        </div>

        {list.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {list.map((p) => (
              <Link
                key={p.id}
                href={`/calendar?project=${p.id}`}
                className={clsx(
                  "px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition-colors",
                  p.id === activeProjectId
                    ? "bg-ink text-white border-ink"
                    : "border-line/30 text-slate hover:border-line/60 hover:text-ink"
                )}
              >
                {p.name}
              </Link>
            ))}
          </div>
        )}

        {activeProjectId ? (
          (items || []).length > 0 ? (
            <ScheduleGantt items={(items || []) as ScheduleItem[]} />
          ) : (
            <Card className="text-center py-12">
              <p className="text-slate text-sm">
                No schedule items yet for this project. Run the schedule migration + seed, or add rows to{" "}
                <code className="font-mono text-xs">schedule_items</code>.
              </p>
            </Card>
          )
        ) : (
          <Card className="text-center py-12"><p className="text-slate text-sm">No projects yet.</p></Card>
        )}
      </main>
    </>
  );
}
