import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Topbar } from "@/components/layout/topbar";
import { EditMeetingForm } from "./edit-form";

export const dynamic = "force-dynamic";

export default async function EditMeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: meeting } = await supabase.from("meetings").select("*").eq("id", id).single();

  if (!meeting) notFound();

  return (
    <>
      <Topbar title="Edit Meeting" />
      <main className="p-8 max-w-lg">
        <EditMeetingForm meeting={meeting} />
      </main>
    </>
  );
}
