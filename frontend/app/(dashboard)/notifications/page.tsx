import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { clsx } from "clsx";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("id,title,body,is_read,created_at,type")
    .order("created_at", { ascending: false });

  return (
    <>
      <Topbar title="Notifications" />
      <main className="p-8 space-y-2">
        {(notifications || []).map((n) => (
          <Card key={n.id} className={clsx("flex items-start justify-between", !n.is_read && "border-l-4 border-l-amber")}>
            <div>
              <p className="eyebrow">{n.type.replace("_", " ")}</p>
              <p className="font-medium text-ink mt-1">{n.title}</p>
              {n.body && <p className="text-sm text-slate mt-1">{n.body}</p>}
            </div>
            <p className="text-xs font-mono text-slate whitespace-nowrap">{new Date(n.created_at).toLocaleString()}</p>
          </Card>
        ))}
        {(!notifications || notifications.length === 0) && (
          <Card className="text-center py-12"><p className="text-slate text-sm">You're all caught up.</p></Card>
        )}
      </main>
    </>
  );
}
