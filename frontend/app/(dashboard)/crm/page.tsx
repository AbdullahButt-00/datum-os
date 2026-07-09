import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { Building2, User, Landmark } from "lucide-react";
import { clsx } from "clsx";

export const dynamic = "force-dynamic";

const KIND_ICON = { org: Building2, person: User, authority: Landmark } as const;

function fmtDate(s: string | null) {
  if (!s) return null;
  return new Date(s + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" });
}

export default async function CrmPage() {
  const supabase = await createClient();
  const { data: contacts } = await supabase
    .from("crm_contacts")
    .select("id,name,role_title,kind,last_activity_date,last_activity_note,next_action,next_action_date,projects(name)")
    .order("last_activity_date", { ascending: false });

  const list = contacts || [];

  return (
    <>
      <Topbar title="CRM" />
      <main className="p-8 max-w-[880px] space-y-3">
        <div className="mb-2">
          <p className="eyebrow mb-1">Every client &amp; consultant</p>
          <h1 className="font-display text-2xl text-ink">CRM</h1>
          <p className="text-slate text-[14.5px] mt-2 max-w-[70ch]">
            Every relationship on every project, with the last thing that happened and the next thing due —
            pulled straight from meeting minutes, no re-typing.
          </p>
        </div>

        {list.map((c: any) => {
          const Icon = KIND_ICON[c.kind as keyof typeof KIND_ICON] || User;
          const overdue = c.next_action_date && new Date(c.next_action_date) < new Date();
          return (
            <Card key={c.id} className="flex items-center justify-between gap-4 py-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-paper2 border border-line/20 flex items-center justify-center shrink-0">
                  <Icon size={16} className="text-blueprint" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-ink text-[14.5px] leading-tight">
                    {c.name}
                    {c.role_title && <span className="text-slate font-normal text-[12.5px] ml-2">{c.role_title}</span>}
                  </p>
                  <p className="text-[12px] text-slate mt-1 truncate">
                    {c.projects?.name || "—"}
                    {c.last_activity_note && <> · {c.last_activity_note}</>}
                  </p>
                  {c.last_activity_date && (
                    <p className="text-[11px] text-line font-mono mt-0.5">{fmtDate(c.last_activity_date)}</p>
                  )}
                </div>
              </div>
              {c.next_action && (
                <div className="text-right shrink-0">
                  <p className="eyebrow mb-1">Next</p>
                  <p className="text-[13px] text-ink">{c.next_action}</p>
                  {c.next_action_date && (
                    <p className={clsx("text-[11.5px] font-mono mt-0.5", overdue ? "text-risk" : "text-slate")}>
                      {fmtDate(c.next_action_date)}
                    </p>
                  )}
                </div>
              )}
            </Card>
          );
        })}

        {list.length === 0 && (
          <Card className="text-center py-12">
            <p className="text-slate text-sm">
              No CRM contacts yet. Run the schedule/CRM migration + seed, or add rows to{" "}
              <code className="font-mono text-xs">crm_contacts</code>.
            </p>
          </Card>
        )}
      </main>
    </>
  );
}
