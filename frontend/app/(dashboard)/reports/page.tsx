import { Topbar } from "@/components/layout/topbar";
import { Card, CardEyebrow } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const supabase = await createClient();
  const { data: health } = await supabase
    .from("project_health")
    .select("project_id,score,status,task_completion_rate,overdue_task_count,open_risk_count,projects(name)")
    .order("calculated_at", { ascending: false });

  return (
    <>
      <Topbar title="Reports" />
      <main className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        {(health || []).map((h: any) => (
          <Card key={h.project_id}>
            <div className="flex items-start justify-between">
              <CardEyebrow>{h.projects?.name || "Project"}</CardEyebrow>
              <Badge status={h.status}>{h.status.replace("_", " ")}</Badge>
            </div>
            <p className="font-display text-3xl mt-1">{Math.round(h.score)}<span className="text-sm text-slate">/100</span></p>
            <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
              <div><p className="text-slate text-xs">Completion</p><p className="font-mono">{Math.round(h.task_completion_rate || 0)}%</p></div>
              <div><p className="text-slate text-xs">Overdue</p><p className="font-mono text-risk">{h.overdue_task_count}</p></div>
              <div><p className="text-slate text-xs">Blocked</p><p className="font-mono text-attention">{h.open_risk_count}</p></div>
            </div>
          </Card>
        ))}
        {(!health || health.length === 0) && (
          <Card className="col-span-full text-center py-12"><p className="text-slate text-sm">No health reports yet — Workflow 07 calculates these every 6 hours.</p></Card>
        )}
      </main>
    </>
  );
}
