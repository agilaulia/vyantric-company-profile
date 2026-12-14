import { ApiNote, Panel, Section } from "@/components/ui/primitives";
import type { getCompany } from "@/server/services/company.service";

type Company = Awaited<ReturnType<typeof getCompany>>;

export function ProfileSection({ data }: { data: Company }) {
  return (
    <Section
      id="profile"
      index="01 · PROFILE & CORE VALUES"
      title="One accountable partner for continuous cybersecurity operations."
      lead={data.profile?.summary}
      band
    >
      <h3 className="mb-4 text-sm font-medium text-ink">What we operate</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.pillars.map((p) => (
          <Panel key={p.slug}>
            <h4 className="text-[15px] font-medium text-ink">{p.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{p.description}</p>
          </Panel>
        ))}
      </div>

      <h3 className="mb-4 mt-12 text-sm font-medium text-ink">Why Vyantric</h3>
      <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {data.differentiators.map((d) => (
          <div key={d.slug} className="bg-panel p-5">
            <h4 className="text-[15px] font-medium text-ink">{d.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{d.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="mb-4 text-sm font-medium text-ink">Build a SOC — or turn one on</h3>
          <div className="overflow-x-auto rounded-md border border-line">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-panel text-xs text-ink-3">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Aspect</th>
                  <th className="px-4 py-2.5 font-medium">Internal SOC</th>
                  <th className="px-4 py-2.5 font-medium text-accent">Vyantric</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.internalSocVsVyantric.map((r) => (
                  <tr key={r.aspect}>
                    <td className="px-4 py-3 text-ink">{r.aspect}</td>
                    <td className="px-4 py-3 text-ink-2">{r.internalSoc}</td>
                    <td className="px-4 py-3 text-ink">{r.vyantric}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-ink-3">Cost comparisons are indicative. Final commercial terms are agreed per engagement scope.</p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-medium text-ink">Frameworks we help you operate and evidence</h3>
          <ul className="flex flex-wrap gap-2">
            {data.complianceFrameworks.map((f) => (
              <li key={f.slug} title={f.description} className="rounded border border-line-strong px-2.5 py-1 text-xs text-ink-2">
                {f.title}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-ink-3">
            Vyantric supports clients in operating, evidencing and continuously improving these controls. It does not replace certification
            bodies or regulators.
          </p>

          <h3 className="mb-3 mt-8 text-sm font-medium text-ink">Industries served</h3>
          <ul className="divide-y divide-line rounded-md border border-line">
            {data.industriesServed.map((i) => (
              <li key={i.slug} className="px-4 py-2.5 text-sm">
                <span className="text-ink">{i.title}</span>
                <span className="text-ink-3"> — {i.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ApiNote path="/api/v1/company" />
    </Section>
  );
}
