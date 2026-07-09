"use client";

import { useMemo, useState } from "react";
import { clsx } from "clsx";
import { Check, Flag } from "lucide-react";
import type { ScheduleItem } from "@/lib/types";

const DAY = 1000 * 60 * 60 * 24;
const ROW_H = 44;
const LABEL_W = 240;
const PX_PER_DAY = 4.2; // controls how wide the timeline scrolls

function toDate(s: string | null) {
  return s ? new Date(s + "T00:00:00") : null;
}
function monthLabel(d: Date) {
  return d.toLocaleDateString("en-US", { month: "short", year: d.getMonth() === 0 ? "numeric" : undefined });
}
function fmt(d: Date | null) {
  return d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—";
}

export function ScheduleGantt({ items }: { items: ScheduleItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const phases = items.filter((i) => i.category === "phase").sort((a, b) => a.sort_order - b.sort_order);
  const milestones = items.filter((i) => i.category === "milestone").sort((a, b) => a.sort_order - b.sort_order);

  const { rangeStart, rangeEnd, months, totalDays } = useMemo(() => {
    const dates: Date[] = [];
    items.forEach((i) => {
      [i.baseline_start, i.baseline_end, i.current_start, i.current_end, i.milestone_date].forEach((s) => {
        const d = toDate(s);
        if (d) dates.push(d);
      });
    });
    dates.push(new Date());
    if (dates.length === 0) {
      dates.push(new Date());
    }
    const min = new Date(Math.min(...dates.map((d) => d.getTime())));
    const max = new Date(Math.max(...dates.map((d) => d.getTime())));
    const start = new Date(min.getFullYear(), min.getMonth(), 1);
    const end = new Date(max.getFullYear(), max.getMonth() + 1, 1);
    const months: Date[] = [];
    const cursor = new Date(start);
    while (cursor < end) {
      months.push(new Date(cursor));
      cursor.setMonth(cursor.getMonth() + 1);
    }
    const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / DAY));
    return { rangeStart: start, rangeEnd: end, months, totalDays };
  }, [items]);

  const timelineWidth = Math.max(months.length * 120, totalDays * PX_PER_DAY);

  function pos(startS: string | null, endS: string | null) {
    const s = toDate(startS);
    const e = toDate(endS) || s;
    if (!s || !e) return null;
    const left = ((s.getTime() - rangeStart.getTime()) / DAY) / totalDays * 100;
    const width = Math.max(0.6, ((e.getTime() - s.getTime()) / DAY) / totalDays * 100);
    return { left: `${left}%`, width: `${width}%` };
  }

  function posDate(dateS: string | null) {
    const d = toDate(dateS);
    if (!d) return null;
    return `${((d.getTime() - rangeStart.getTime()) / DAY) / totalDays * 100}%`;
  }

  const todayLeft = posDate(new Date().toISOString().slice(0, 10));
  const selected = items.find((i) => i.id === selectedId) || null;

  return (
    <div className="bg-white/60 border border-line/30 rounded-sm">
      {/* Legend */}
      <div className="flex items-center gap-5 px-5 py-3 border-b border-line/15 text-[11px] text-slate flex-wrap">
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-1.5 rounded-full bg-hairline2 border border-line/30" /> Baseline</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-4 h-1.5 rounded-full bg-blueprint" /> Current / % done</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rotate-45 bg-healthy inline-block" /> Milestone</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rotate-45 border border-risk inline-block" /> Owner sign-off</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-px h-3 bg-ink inline-block" /> Today</span>
      </div>

      <div className="overflow-x-auto">
        <div style={{ minWidth: LABEL_W + timelineWidth }}>
          {/* Month header */}
          <div className="flex border-b border-line/15 sticky top-0 bg-white/95 z-10">
            <div style={{ width: LABEL_W }} className="shrink-0" />
            <div className="relative flex-1" style={{ width: timelineWidth }}>
              <div className="flex">
                {months.map((m, idx) => (
                  <div
                    key={idx}
                    className="border-l border-line/10 px-2 py-2 text-[11px] font-mono text-slate uppercase tracking-wide shrink-0"
                    style={{ width: `${100 / months.length}%` }}
                  >
                    {monthLabel(m)}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Milestone band */}
          {milestones.length > 0 && (
            <div className="flex border-b border-line/15 bg-paper2/40">
              <div style={{ width: LABEL_W }} className="shrink-0 px-4 py-3 eyebrow flex items-center">Milestones</div>
              <div className="relative flex-1" style={{ width: timelineWidth, height: 54 }}>
                {todayLeft && <div className="absolute top-0 bottom-0 w-px bg-ink/70 z-0" style={{ left: todayLeft }} />}
                {milestones.map((m) => {
                  const left = posDate(m.milestone_date);
                  if (!left) return null;
                  const done = m.status === "done";
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedId(m.id)}
                      className="absolute top-2 -translate-x-1/2 flex flex-col items-center gap-1 group"
                      style={{ left }}
                    >
                      <span
                        className={clsx(
                          "w-2.5 h-2.5 rotate-45 inline-block",
                          done ? "bg-healthy" : m.requires_signoff ? "border-2 border-risk bg-paper" : "border-2 border-blueprint bg-paper"
                        )}
                      />
                      <span className="text-[10px] text-slate whitespace-nowrap font-mono group-hover:text-ink">{m.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Phase rows */}
          {phases.map((p) => {
            const baseline = pos(p.baseline_start, p.baseline_end);
            const current = pos(p.current_start, p.current_end);
            return (
              <div
                key={p.id}
                className={clsx(
                  "flex border-b border-line/10 hover:bg-white/60 cursor-pointer",
                  selectedId === p.id && "bg-blueprint/5"
                )}
                style={{ height: ROW_H }}
                onClick={() => setSelectedId(p.id)}
              >
                <div style={{ width: LABEL_W }} className="shrink-0 flex items-center gap-2 px-4 text-[13px] text-ink">
                  {p.status === "done" ? (
                    <Check size={13} className="text-healthy shrink-0" />
                  ) : p.status === "in_progress" ? (
                    <Flag size={12} className="text-amber shrink-0" />
                  ) : (
                    <span className="w-[13px] shrink-0" />
                  )}
                  <span className="truncate">{p.name}</span>
                </div>
                <div className="relative flex-1" style={{ width: timelineWidth }}>
                  {todayLeft && <div className="absolute top-0 bottom-0 w-px bg-ink/70" style={{ left: todayLeft }} />}
                  {baseline && (
                    <div
                      className="absolute top-1/2 -translate-y-1/2 h-2 rounded-full bg-hairline2 border border-line/30"
                      style={{ left: baseline.left, width: baseline.width }}
                    />
                  )}
                  {current && (
                    <div
                      className="absolute h-2 rounded-full bg-blueprint overflow-hidden"
                      style={{ left: current.left, width: current.width, top: "calc(50% + 5px)" }}
                    >
                      <div className="h-full bg-ink/40" style={{ width: `${p.percent_done}%` }} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="border-t border-line/20 px-5 py-4 bg-paper2/50">
          <p className="eyebrow mb-1">{selected.category === "milestone" ? "Milestone" : "Phase"}</p>
          <p className="font-display text-[15px] text-ink font-medium">{selected.name}</p>
          {selected.category === "phase" ? (
            <div className="flex gap-6 mt-2 text-[12px] text-slate font-mono">
              <span>Baseline: {fmt(toDate(selected.baseline_start))} – {fmt(toDate(selected.baseline_end))}</span>
              <span>Current: {fmt(toDate(selected.current_start))} – {fmt(toDate(selected.current_end))}</span>
              <span>{selected.percent_done}% done</span>
            </div>
          ) : (
            <p className="text-[12px] text-slate font-mono mt-2">{fmt(toDate(selected.milestone_date))}{selected.requires_signoff ? " · Owner sign-off required" : ""}</p>
          )}
          {selected.detail && <p className="text-[13px] text-[#3a4250] mt-2 max-w-[70ch]">{selected.detail}</p>}
        </div>
      )}
    </div>
  );
}
