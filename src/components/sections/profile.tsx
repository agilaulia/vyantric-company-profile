import { Reveal, ScrollFloat } from "@/components/ui/motion";
import { IconBox, Panel, Section, ShieldIcon } from "@/components/ui/primitives";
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
      <Reveal direction="up">
        <h3 className="mb-5 text-sm font-medium uppercase tracking-wider text-ink-3">What we operate</h3>
      </Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {data.pillars.map((p, idx) => (
          <Reveal key={p.slug} delay={idx * 75} className="h-full">
            <Panel className="h-full">
              <IconBox>
                <ShieldIcon />
              </IconBox>
              <h4 className="mt-5 text-[15px] font-medium text-ink">{p.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{p.description}</p>
            </Panel>
          </Reveal>
        ))}
      </div>

      <Reveal direction="up" delay={40}>
        <h3 className="mb-5 mt-16 text-sm font-medium uppercase tracking-wider text-ink-3">Why Vyantric</h3>
      </Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.differentiators.map((d, idx) => (
          <Reveal key={d.slug} delay={(idx % 3) * 80} className="h-full">
            <Panel className="h-full">
              <h4 className="flex items-center gap-2.5 text-[15px] font-medium text-ink">
                <span aria-hidden className="h-2 w-2 rounded-full bg-gradient-to-br from-accent to-accent-2" />
                {d.title}
              </h4>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{d.description}</p>
            </Panel>
          </Reveal>
        ))}
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <ScrollFloat speed={12} desktopOnly>
          <Reveal direction="right" delay={60}>
            <h3 className="mb-5 text-sm font-medium uppercase tracking-wider text-ink-3">Build a SOC — or turn one on</h3>
            <div className="surface surface-flat overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="text-xs text-ink-3">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3.5 font-medium">Aspect</th>
                    <th className="px-5 py-3.5 font-medium">Internal SOC</th>
                    <th className="px-5 py-3.5 font-medium text-accent-hover">Vyantric</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.internalSocVsVyantric.map((r) => (
                    <tr key={r.aspect} className="transition-colors duration-150 hover:bg-white/[0.03]">
                      <td className="px-5 py-3.5 text-ink">{r.aspect}</td>
                      <td className="px-5 py-3.5 text-ink-2">{r.internalSoc}</td>
                      <td className="px-5 py-3.5 text-ink">{r.vyantric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-ink-3">Cost comparisons are indicative. Final commercial terms are agreed per engagement scope.</p>
          </Reveal>
        </ScrollFloat>

        <ScrollFloat speed={-14} desktopOnly>
          <Reveal direction="left" delay={140}>
            <h3 className="mb-5 text-sm font-medium uppercase tracking-wider text-ink-3">Frameworks we help you operate and evidence</h3>
            <ul className="flex flex-wrap gap-2">
              {data.complianceFrameworks.map((f) => (
                <li
                  key={f.slug}
                  title={f.description}
                  className="rounded-full border border-line-strong bg-white/[0.03] px-3.5 py-1.5 text-xs text-ink-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent/10 hover:text-ink"
                >
                  {f.title}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink-3">
              Vyantric supports clients in operating, evidencing and continuously improving these controls. It does not replace certification
              bodies or regulators.
            </p>

            <h3 className="mb-4 mt-10 text-sm font-medium uppercase tracking-wider text-ink-3">Industries served</h3>
            <ul className="space-y-2">
              {data.industriesServed.map((i) => (
                <li
                  key={i.slug}
                  className="rounded-2xl border border-line bg-white/[0.025] px-5 py-3 text-sm transition-colors duration-200 hover:border-line-strong hover:bg-white/[0.05]"
                >
                  <span className="text-ink">{i.title}</span>
                  <span className="text-ink-3"> — {i.description}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </ScrollFloat>
      </div>
    </Section>
  );
}
