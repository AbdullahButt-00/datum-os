import { Card, CardEyebrow } from "@/components/ui/card";

export function WidgetCard({
  label, value, sublabel, accent = "text-ink",
}: { label: string; value: string | number; sublabel?: string; accent?: string }) {
  return (
    <Card>
      <CardEyebrow>{label}</CardEyebrow>
      <p className={`font-display text-3xl ${accent}`}>{value}</p>
      {sublabel && <p className="text-xs text-slate mt-1">{sublabel}</p>}
    </Card>
  );
}
