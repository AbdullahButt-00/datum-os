import { Topbar } from "@/components/layout/topbar";
import { Card, CardEyebrow } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DecisionsPage() {
  const supabase = await createClient();
  const { data: decisions } = await supabase
    .from("decision_logs")
    .select("id,decision,rationale,decided_by,decided_at,projects(name)")
    .order("decided_at", { ascending: false });

  return (
    <>
      <Topbar title="Decision Ledger" />
      <main className="p-8 space-y-4">
        {(decisions || []).map((d: any) => (
          <Card key={d.id}>
            <div className="flex items-start justify-between">
              <CardEyebrow>{d.projects?.name || "Project"} · {new Date(d.decided_at).toLocaleDateString()}</CardEyebrow>
            </div>
            <p className="text-ink font-medium">{d.decision}</p>
            {d.rationale && <p className="text-sm text-slate mt-1">{d.rationale}</p>}
          </Card>
        ))}
        {(!decisions || decisions.length === 0) && (
          <Card className="text-center py-12"><p className="text-slate text-sm">No decisions logged yet.</p></Card>
        )}
      </main>
    </>
  );
}
