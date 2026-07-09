"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  LayoutGrid, FolderKanban, Video, CheckSquare, GitBranch,
  Users, Calendar, BarChart3, Bell, Settings, Workflow,
} from "lucide-react";

const nav = [
  { href: "/how-it-works", label: "How it works", icon: Workflow },
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/meetings", label: "Meetings", icon: Video },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/decisions", label: "Decision Ledger", icon: GitBranch },
  { href: "/crm", label: "CRM", icon: Users },
  { href: "/calendar", label: "Schedule", icon: Calendar },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 shrink-0 bg-ink text-[#E8E9EC] min-h-screen flex flex-col sticky top-0 h-screen">
      <div className="px-[22px] pt-[26px] pb-4">
        <p className="font-display font-bold text-2xl tracking-[0.14em] text-white">DATUM</p>
        <div className="flex items-center my-3 opacity-90">
          <span className="w-px h-2 bg-risk" />
          <span className="flex-1 h-px bg-white/15 ml-px" />
        </div>
        <p className="text-[11.5px] text-[#9aa3b0] leading-relaxed">One source of truth for the whole studio.</p>
      </div>
      <nav className="flex-1 px-3 py-2 space-y-0.5 mt-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active ? "bg-risk/15 text-white" : "text-[#aab2bd] hover:bg-white/5 hover:text-[#E8E9EC]"
              )}
            >
              <Icon size={17} strokeWidth={1.75} className={active ? "text-risk" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-[22px] py-[18px] border-t border-white/10">
        <p className="text-xs text-[#cdd2da] font-medium">Your studio</p>
        <p className="text-[10.5px] text-[#737d8a] mt-1">Capture once. Organize forever.</p>
      </div>
    </aside>
  );
}
