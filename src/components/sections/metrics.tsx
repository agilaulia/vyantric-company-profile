import { ApiNote, Panel, Section } from "@/components/ui/primitives";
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
      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-panel text-xs text-ink-3">
            <tr>
              <th className="px-4 py-2.5 font-medium">Service</th>
              <th className="px-4 py-2.5 font-medium">Measurement</th>
              <th className="px-4 py-2.5 font-medium">Low</th>
              <th className="px-4 py-2.5 font-medium">Medium</th>
              <th className="px-4 py-2.5 font-medium">High</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={`${r.serviceArea}-${r.measurement}`}>
                <td className="px-4 py-3 text-ink-2">{r.serviceArea}</td>
                <td className="px-4 py-3 text-ink">{r.measurement}</td>
                {r.unified ? (
                  <td colSpan={3} className="px-4 py-3 font-mono text-ink">
                    {r.unified}
                  </td>
                ) : (
                  <>
                    <td className="px-4 py-3 font-mono text-ink">{r.low}</td>
                    <td className="px-4 py-3 font-mono text-ink">{r.medium}</td>
                    <td className="px-4 py-3 font-mono text-ink">{r.high}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ApiNote path="/api/v1/metrics" />

      <h3 className="mb-4 mt-14 text-sm font-medium text-ink">Measured by resilience outcomes, not activity</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.successMetrics.map((m) => (
          <Panel key={m.title}>
            <h4 className="text-[15px] font-medium text-ink">{m.title}</h4>
            <ul className="mt-3 space-y-1.5 text-sm text-ink-2">
              {(m.indicators as string[]).map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-3">Final service levels are agreed per engagement. Sample targets are provided during the proposal stage.</p>

      <div className="mt-14 grid gap-4 lg:grid-cols-[1fr_1fr]">
        {data.evidenceDeliverables.map((e) => (
          <Panel key={e.title}>
            <h4 className="text-sm font-medium text-ink">{e.title}</h4>
            <ul className="mt-3 grid gap-1.5 text-sm text-ink-2 sm:grid-cols-2">
              {(e.indicators as string[]).map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>

      <h3 className="mb-4 mt-14 text-sm font-medium text-ink">Why continuous operations matter</h3>
      <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {data.riskBenchmarks.items.map((b) => (
          <div key={b.title} className="bg-panel p-5">
            <p className="font-mono text-2xl text-ink">{"value" in b ? b.value : ""}</p>
            <p className="mt-2 text-sm text-ink-2">{b.title}</p>
            <p className="mt-1 text-xs text-ink-3">{(b.indicators as string[])[0]}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-3">{data.riskBenchmarks.note}</p>
    </Section>
  );
}
