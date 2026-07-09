import { Bell, Search } from "lucide-react";

export function Topbar({ title }: { title: string }) {
  return (
    <header className="flex items-center justify-between border-b border-line/20 bg-paper/80 backdrop-blur px-8 py-4">
      <div>
        <p className="eyebrow">Datum / {title}</p>
        <h1 className="font-display text-2xl text-ink mt-0.5">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 rounded-sm border border-line/30 bg-white/70 px-3 py-1.5">
          <Search size={14} className="text-slate" />
          <input placeholder="Search projects, tasks..." className="bg-transparent text-sm outline-none w-56 placeholder:text-slate" />
        </div>
        <button className="relative rounded-sm p-2 border border-line/30 bg-white/70">
          <Bell size={16} className="text-blueprint" />
        </button>
      </div>
    </header>
  );
}
