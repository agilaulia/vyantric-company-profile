import { Reveal } from "@/components/ui/motion";
import { Panel, Section } from "@/components/ui/primitives";
import type { getMetrics } from "@/server/services/metrics.service";

type Metrics = Awaited<ReturnType<typeof getMetrics>>;
type SlaRow = { serviceArea: string; measurement: string; low?: string | null; medium?: string | null; high?: string | null; unified?: string | null };

export function MetricsSection({ data }: { data: Metrics }) {
  const rows = data.sla.rows as SlaRow[];

  return (
    <Section
      id="sla"
      index="04 · METRICS & SLA"
      title="Contractual. Measured. Not claims."
      lead="First response is the same on all three tiers. SLA credits apply when a commitment is breached."
    >
      <Reveal direction="up" delay={60}>
        <div className="surface surface-flat overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs text-ink-3">
              <tr className="border-b border-line">
                <th className="px-5 py-4 font-medium">Service</th>
                <th className="px-5 py-4 font-medium">Measurement</th>
                <th className="px-5 py-4 font-medium">Low</th>
                <th className="px-5 py-4 font-medium">Medium</th>
                <th className="px-5 py-4 font-medium">High</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={`${r.serviceArea}-${r.measurement}`} className="transition-colors duration-150 hover:bg-white/[0.03]">
                  <td className="px-5 py-3.5 text-ink-2">{r.serviceArea}</td>
                  <td className="px-5 py-3.5 text-ink">{r.measurement}</td>
                  {r.unified ? (
                    <td colSpan={3} className="px-5 py-3.5">
                      <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-accent-hover">{r.unified}</span>
                    </td>
                  ) : (
                    <>
                      <td className="px-5 py-3.5 font-mono text-ink">{r.low}</td>
                      <td className="px-5 py-3.5 font-mono text-ink">{r.medium}</td>
                      <td className="px-5 py-3.5 font-mono text-ink">{r.high}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>

      <Reveal direction="up">
        <h3 className="mb-5 mt-20 text-sm font-medium uppercase tracking-wider text-ink-3">Measured by resilience outcomes, not activity</h3>
      </Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {data.successMetrics.map((m, idx) => (
          <Reveal key={m.title} delay={idx * 75} className="h-full">
            <Panel className="h-full">
              <h4 className="text-[15px] font-medium text-ink">{m.title}</h4>
              <ul className="mt-4 space-y-2 text-sm text-ink-2">
                {(m.indicators as string[]).map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-accent to-accent-2" />
                    {i}
                  </li>
                ))}
              </ul>
            </Panel>
          </Reveal>
        ))}
      </div>
      <p className="mt-4 text-xs text-ink-3">Final service levels are agreed per engagement. Sample targets are provided during the proposal stage.</p>

      <div className="mt-16 grid gap-5 lg:grid-cols-[1fr_1fr]">
        {data.evidenceDeliverables.map((e, idx) => (
          <Reveal key={e.title} delay={idx * 100} className="h-full">
            <Panel className="h-full">
              <h4 className="text-sm font-medium text-ink">{e.title}</h4>
              <ul className="mt-4 flex flex-wrap gap-2 text-sm text-ink-2">
                {(e.indicators as string[]).map((i) => (
                  <li key={i} className="rounded-full border border-line bg-white/[0.03] px-3.5 py-1.5 text-xs">
                    {i}
                  </li>
                ))}
              </ul>
            </Panel>
          </Reveal>
        ))}
      </div>

      <Reveal direction="up" delay={60}>
        <h3 className="mb-5 mt-20 text-sm font-medium uppercase tracking-wider text-ink-3">Why continuous operations matter</h3>
      </Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {data.riskBenchmarks.items.map((b, idx) => (
          <Reveal key={b.title} delay={idx * 75} className="h-full">
            <Panel className="h-full">
              <p className="text-gradient font-mono text-3xl font-medium">{"value" in b ? b.value : ""}</p>
              <p className="mt-3 text-sm text-ink-2">{b.title}</p>
              <p className="mt-2 text-xs text-ink-3">{(b.indicators as string[])[0]}</p>
            </Panel>
          </Reveal>
        ))}
      </div>
      <p className="mt-4 text-xs text-ink-3">{data.riskBenchmarks.note}</p>
    </Section>
  );
}
