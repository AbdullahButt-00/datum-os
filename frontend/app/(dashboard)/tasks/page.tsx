import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { TaskStatusButton } from "@/components/tasks/task-status-button";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const supabase = await createClient();
  const { data: tasks } = await supabase
    .from("tasks")
    .select("id,title,status,priority,due_date,projects(name)")
    .order("due_date", { ascending: true, nullsFirst: false });

  return (
    <>
      <Topbar title="Tasks" />
      <main className="p-8">
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-blueprint text-paper/90 text-left">
              <tr>
                <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Task</th>
                <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Project</th>
                <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Priority</th>
                <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Due</th>
                <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody>
              {(tasks || []).map((t: any) => {
                const overdue = t.due_date && new Date(t.due_date) < new Date() && t.status !== "completed";
                return (
                  <tr key={t.id} className="border-t border-line/10 hover:bg-white/40">
                    <td className="px-4 py-3">{t.title}</td>
                    <td className="px-4 py-3 text-slate">{t.projects?.name || "—"}</td>
                    <td className="px-4 py-3 capitalize text-slate">{t.priority}</td>
                    <td className={`px-4 py-3 font-mono ${overdue ? "text-risk" : "text-slate"}`}>
                      {t.due_date ? new Date(t.due_date).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3"><TaskStatusButton taskId={t.id} status={t.status} /></td>
                  </tr>
                );
              })}
              {(!tasks || tasks.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate text-sm">No tasks yet — they're created automatically from meeting transcripts.</td></tr>
              )}
            </tbody>
          </table>
        </Card>
      </main>
    </>
  );
}
