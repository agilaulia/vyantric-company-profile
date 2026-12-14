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
    <ol className={`grid gap-px overflow-hidden rounded-md border border-line bg-line ${cols}`}>
      {steps.map((s) => (
        <li key={s.step} className="bg-panel p-5 transition-colors duration-200 hover:bg-panel-hover/60">
          <span className="font-mono text-xs text-accent">{pad(s.step)}</span>
          <h4 className="mt-2 text-[15px] font-medium text-ink">{s.title}</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{s.description}</p>
        </li>
      ))}
    </ol>
  );
}

function PhaseGrid({ phases }: { phases: Phase[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {phases.map((p, idx) => (
        <li key={p.phase} className="h-full">
          <Reveal delay={idx * 80} className="h-full">
            <div className="h-full rounded-md border border-line bg-panel p-5 transition-[transform,border-color,background-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-line-strong hover:bg-panel-hover/60">
              <p className="font-mono text-xs text-accent">
                {pad(p.phase)} · {p.timeframe}
              </p>
              <h4 className="mt-2 text-[15px] font-medium text-ink">{p.title}</h4>
              <ul className="mt-3 space-y-1.5 text-sm text-ink-2">
                {(p.milestones as string[]).map((m) => (
                  <li key={m} className="flex gap-2">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-3" />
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
                  <p className="mt-3 text-sm text-ink-2">Raw alert → Validated case → Executive report → Control improvement.</p>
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
                  <p className="mt-3 text-xs text-ink-3">Timeline is indicative. Final onboarding plan is agreed per engagement scope and environment complexity.</p>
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
