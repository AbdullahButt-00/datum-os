import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";

export const dynamic = "force-static";

const TOP_NODES = [
  { letter: "M", title: "Meeting", sub: "Captured / transcript" },
  { letter: "M", title: "Minutes", sub: "Auto-structured" },
  { letter: "D", title: "Decisions", sub: "Logged & traceable" },
  { letter: "T", title: "Tasks", sub: "Assigned to staff" },
  { letter: "E", title: "Client email", sub: "Drafted for you" },
];

const NODE_X = [120, 320, 520, 720, 920];
const NODE_Y = 40;

export default function HowItWorksPage() {
  return (
    <>
      <Topbar title="How it works" />
      <main className="p-8 space-y-6">
        <div>
          <p className="eyebrow mb-1">Onevision · Oneteam · Onespace</p>
          <h1 className="font-display text-2xl text-ink">The studio, running on one system</h1>
          <p className="text-slate text-[14.5px] mt-2 max-w-[70ch]">
            DATUM turns every meeting into minutes, decisions, assigned tasks, follow-up emails, schedule
            visibility, and a daily leadership brief — without re-typing the work.
          </p>
        </div>

        <Card className="p-8">
          <p className="eyebrow mb-6">The closed loop</p>

          <svg viewBox="0 0 1040 400" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="loopArrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#C8472E" />
              </marker>
            </defs>

            {/* horizontal dashed connector across the top icons */}
            <line x1="136" y1={NODE_Y} x2="904" y2={NODE_Y} stroke="#5A6473" strokeOpacity="0.25" strokeDasharray="4 4" />

            {/* diagonal connectors from each top box down into the hub */}
            {NODE_X.map((x, i) => (
              <line
                key={i}
                x1={x} y1="118" x2="520" y2="210"
                stroke="#5A6473" strokeOpacity="0.3" strokeDasharray="3 4"
              />
            ))}

            {/* hub -> daily brief / crm */}
            <line x1="520" y1="266" x2="360" y2="300" stroke="#5A6473" strokeOpacity="0.3" strokeDasharray="3 4" />
            <line x1="520" y1="266" x2="680" y2="300" stroke="#5A6473" strokeOpacity="0.3" strokeDasharray="3 4" />

            {/* looping arrow: hub back to the first "Meeting" node, closing the loop */}
            <path
              d="M 400,238 C 160,300 40,300 40,150 C 40,95 75,62 104,52"
              fill="none"
              stroke="#C8472E"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              markerEnd="url(#loopArrow)"
            />

            {/* top row icons + boxes */}
            {TOP_NODES.map((n, i) => {
              const x = NODE_X[i];
              return (
                <g key={n.title}>
                  <circle cx={x} cy={NODE_Y} r="16" fill="#1A2230" />
                  <text x={x} y={NODE_Y + 5} textAnchor="middle" fontSize="13" fontFamily="var(--font-mono)" fill="#FBFAF7">
                    {n.letter}
                  </text>
                  <rect x={x - 70} y="64" width="140" height="54" rx="4" fill="#FFFFFF" stroke="#5A6473" strokeOpacity="0.2" />
                  <text x={x} y="86" textAnchor="middle" fontSize="13.5" fontFamily="var(--font-display)" fontWeight={600} fill="#1A2230">
                    {n.title}
                  </text>
                  <text x={x} y="104" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="#5A6473">
                    {n.sub}
                  </text>
                </g>
              );
            })}

            {/* hub */}
            <rect x="390" y="210" width="260" height="56" rx="4" fill="#1A2230" />
            <text x="520" y="233" textAnchor="middle" fontSize="14" fontFamily="var(--font-display)" fontWeight={700} fill="#FFFFFF">
              Single source of truth
            </text>
            <text x="520" y="251" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="#9aa3b0">
              every project, one system
            </text>

            {/* daily brief */}
            <rect x="250" y="300" width="220" height="56" rx="4" fill="#F4F2EC" stroke="#5A6473" strokeOpacity="0.2" />
            <text x="360" y="323" textAnchor="middle" fontSize="13" fontFamily="var(--font-display)" fontWeight={600} fill="#1A2230">
              Daily brief
            </text>
            <text x="360" y="341" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="#5A6473">
              the studio on one screen
            </text>

            {/* crm */}
            <rect x="570" y="300" width="220" height="56" rx="4" fill="#F4F2EC" stroke="#5A6473" strokeOpacity="0.2" />
            <text x="680" y="323" textAnchor="middle" fontSize="13" fontFamily="var(--font-display)" fontWeight={600} fill="#1A2230">
              CRM
            </text>
            <text x="680" y="341" textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="#5A6473">
              every client &amp; consultant
            </text>
          </svg>

          <p className="text-center text-[12px] text-slate font-mono mt-4">
            Capture once. It flows everywhere. Nothing re-typed, nothing dropped.
          </p>
        </Card>
      </main>
    </>
  );
}
