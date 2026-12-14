import { Reveal } from "@/components/ui/motion";
import { Section } from "@/components/ui/primitives";
import { Tabs } from "@/components/ui/tabs";

export type Step = { step: number; title: string; description: string };
export type Phase = { phase: number; timeframe: string; title: string; milestones: unknown };
export type OperationsData = {
  continuousCycle: Step[];
  incidentWorkflow: Step[];
  onboarding90Day: Phase[];
  maturityRoadmap12Month: Phase[];
};

const pad = (n: number) => String(n).padStart(2, "0");

function StepGrid({ steps, cols }: { steps: Step[]; cols: string }) {
  return (
    <ol className={`grid gap-4 ${cols}`}>
      {steps.map((s, idx) => (
        <li key={s.step} className="h-full">
          <Reveal delay={(idx % 5) * 70} className="h-full">
            <div className="surface h-full p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/30 bg-gradient-to-br from-accent/25 to-accent-2/15 font-mono text-xs text-accent-hover">
                {pad(s.step)}
              </span>
              <h4 className="mt-4 text-[15px] font-medium text-ink">{s.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.description}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

function PhaseGrid({ phases }: { phases: Phase[] }) {
  return (
    <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {phases.map((p, idx) => (
        <li key={p.phase} className="h-full">
          <Reveal delay={idx * 80} className="h-full">
            <div className="surface h-full p-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[11px] text-accent-hover">
                {pad(p.phase)} · {p.timeframe}
              </span>
              <h4 className="mt-4 text-[15px] font-medium text-ink">{p.title}</h4>
              <ul className="mt-4 space-y-2 text-sm text-ink-2">
                {(p.milestones as string[]).map((m) => (
                  <li key={m} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-accent to-accent-2" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function OperationsSection({ data }: { data: OperationsData }) {
  return (
    <Section
      id="operations"
      index="03 · SECURITY OPERATIONS CYCLE & ONBOARDING"
      title="One continuous cycle — not a series of projects."
      lead="Every incident makes the next detection sharper. Coverage is built on the right foundations in 90 days, then matured over 12 months."
      band
    >
      <Reveal direction="up" delay={60}>
        <Tabs
          label="Operations and onboarding"
          items={[
            {
              id: "cycle",
              label: "Operating cycle",
              content: (
                <div>
                  <StepGrid steps={data.continuousCycle} cols="sm:grid-cols-2 lg:grid-cols-3" />
                  <p className="mt-5 inline-block rounded-full border border-line-strong bg-white/[0.03] px-4 py-2 text-sm text-ink-2">
                    Raw alert → Validated case → Executive report → Control improvement.
                  </p>
                </div>
              ),
            },
            { id: "incident", label: "Incident workflow", content: <StepGrid steps={data.incidentWorkflow} cols="sm:grid-cols-2 lg:grid-cols-5" /> },
            {
              id: "onboarding",
              label: "90-day onboarding",
              content: (
                <div>
                  <PhaseGrid phases={data.onboarding90Day} />
                  <p className="mt-4 text-xs text-ink-3">Timeline is indicative. Final onboarding plan is agreed per engagement scope and environment complexity.</p>
                </div>
              ),
            },
            { id: "maturity", label: "12-month roadmap", content: <PhaseGrid phases={data.maturityRoadmap12Month} /> },
          ]}
        />
      </Reveal>
    </Section>
  );
}
