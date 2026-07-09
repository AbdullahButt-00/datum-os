import { Sidebar } from "@/components/layout/sidebar";

export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen blueprint-bg">
      <Sidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
