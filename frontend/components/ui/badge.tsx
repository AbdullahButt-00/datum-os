import { clsx } from "clsx";

const statusColors: Record<string, string> = {
  healthy: "bg-healthy/15 text-healthy border-healthy/40",
  needs_attention: "bg-attention/15 text-attention border-attention/40",
  at_risk: "bg-risk/15 text-risk border-risk/40",
  open: "bg-line/15 text-line border-line/40",
  in_progress: "bg-amber/15 text-amber border-amber/40",
  blocked: "bg-risk/15 text-risk border-risk/40",
  completed: "bg-healthy/15 text-healthy border-healthy/40",
  active: "bg-healthy/15 text-healthy border-healthy/40",
  planning: "bg-line/15 text-line border-line/40",
  archived: "bg-slate/15 text-slate border-slate/40",
};

export function Badge({ status, children }: { status?: string; children: React.ReactNode }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-mono uppercase tracking-wide",
        (status && statusColors[status]) || "bg-slate/15 text-slate border-slate/40"
      )}
    >
      {children}
    </span>
  );
}
