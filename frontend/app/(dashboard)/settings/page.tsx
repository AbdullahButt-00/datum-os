import { Topbar } from "@/components/layout/topbar";
import { Card, CardEyebrow } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <>
      <Topbar title="Settings" />
      <main className="p-8 max-w-2xl space-y-6">
        <Card>
          <CardEyebrow>Company</CardEyebrow>
          <div className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Company Name</label>
              <Input placeholder="Your firm's name" />
            </div>
            <div>
              <label className="text-xs font-mono uppercase tracking-wide text-slate mb-1 block">Timezone</label>
              <Input placeholder="Asia/Karachi" />
            </div>
            <Button>Save Changes</Button>
          </div>
        </Card>
        <Card>
          <CardEyebrow>Integrations</CardEyebrow>
          <div className="space-y-3 mt-2 text-sm">
            <div className="flex items-center justify-between border-b border-line/10 pb-2">
              <span>Google Gmail</span><Button variant="secondary">Connect</Button>
            </div>
            <div className="flex items-center justify-between border-b border-line/10 pb-2">
              <span>Google Calendar</span><Button variant="secondary">Connect</Button>
            </div>
            <div className="flex items-center justify-between">
              <span>Groq AI</span><Button variant="secondary">Configure</Button>
            </div>
          </div>
        </Card>
      </main>
    </>
  );
}
