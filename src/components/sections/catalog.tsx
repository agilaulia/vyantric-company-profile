import { Reveal } from "@/components/ui/motion";
import { Badge, IconBox, Panel, Section, ShieldIcon } from "@/components/ui/primitives";
import { Tabs } from "@/components/ui/tabs";
import type { getCatalog } from "@/server/services/catalog.service";

type Catalog = Awaited<ReturnType<typeof getCatalog>>;

function Packages({ data }: { data: Catalog }) {
  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-3">
        {data.packages.map((p, idx) => {
          const featured = p.code === "SOVEREIGN";
          return (
            <Reveal key={p.code} delay={idx * 85} className="h-full">
              <Panel className={`flex h-full flex-col ${featured ? "!border-accent/45 shadow-[0_0_0_1px_rgba(63,193,201,0.12),0_30px_60px_-30px_rgba(63,193,201,0.35)]" : ""}`}>
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-base font-medium text-ink">{p.name}</h4>
                  <Badge tone={featured ? "accent" : "neutral"}>{p.code}</Badge>
                </div>
                <p className="mt-3 text-sm text-ink-2">
                  <span className="text-ink-3">For: </span>
                  {p.targetAudience}
                </p>
                <dl className="mt-5 grid grid-cols-3 gap-2 text-xs">
                  {[
                    ["Endpoints", p.maxEndpoints ? `≤ ${p.maxEndpoints}` : "Per scope"],
                    ["Log sources", p.logSourcesLimit ? `≤ ${p.logSourcesLimit}` : "Per scope"],
                    ["Packet capture", p.packetRetention.replace(" retention", "")],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-2xl bg-white/[0.04] px-3 py-3">
                      <dt className="text-ink-3">{k}</dt>
                      <dd className="mt-1 font-mono text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-5 space-y-2.5 text-sm text-ink-2">
                  {(p.features as string[]).map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" fill="currentColor" opacity=".15" />
                        <path d="M7.5 12.5l3 3 6-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </Panel>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-5 text-sm text-ink-2">All tiers include the same contractual SLA. Final scope is agreed per engagement.</p>
    </div>
  );
}

function Services({ data }: { data: Catalog }) {
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.services.map((s, idx) => (
          <Reveal key={s.slug} delay={(idx % 3) * 80} className="h-full">
            <Panel className="h-full">
              <IconBox>
                <ShieldIcon />
              </IconBox>
              <h4 className="mt-5 text-[15px] font-medium text-ink">{s.name}</h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {data.packages
                  .filter((p) => p.includedServices.some((i) => i.slug === s.slug))
                  .map((p) => (
                    <span key={p.code} className="rounded-full bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] text-ink-3">
                      {p.code}
                    </span>
                  ))}
              </div>
            </Panel>
          </Reveal>
        ))}
      </div>
      <p className="mt-5 text-xs text-ink-3">Tier mapping shown above each service is indicative; scope is confirmed per engagement.</p>
    </div>
  );
}

function Models({ data }: { data: Catalog }) {
  return (
    <div>
      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-ink-2">
        Every model integrates with your existing firewall, EDR, NDR, IAM, cloud and monitoring tools. Deployment model and data-residency
        options are agreed per engagement.
      </p>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data.consumptionModels.map((m, idx) => (
          <Reveal key={m.slug} delay={(idx % 3) * 70} className="h-full">
            <Panel className="h-full">
              <h4 className="text-[15px] font-medium text-ink">{m.name}</h4>
              <p className="mt-2 inline-block rounded-full bg-white/[0.05] px-3 py-1 text-xs text-ink-3">Operated by: {m.operatedBy}</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-2">{m.description}</p>
            </Panel>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function Addons({ data }: { data: Catalog }) {
  return (
    <div>
      <p className="mb-5 text-sm text-ink-2">Every add-on is billed at a unit rate stated upfront — nothing appears later.</p>
      <div className="surface surface-flat overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs text-ink-3">
            <tr className="border-b border-line">
              <th className="px-5 py-3.5 font-medium">Add-on</th>
              <th className="px-5 py-3.5 font-medium">Billing basis</th>
              <th className="px-5 py-3.5 font-medium">When it applies</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.addons.map((a) => (
              <tr key={a.slug} className="transition-colors duration-150 hover:bg-white/[0.03]">
                <td className="px-5 py-3.5 font-medium text-ink">{a.name}</td>
                <td className="px-5 py-3.5 text-ink-2">{a.billingBasis}</td>
                <td className="px-5 py-3.5 text-ink-2">{a.appliesWhen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Panel>
          <h4 className="text-sm font-medium text-ink">Included in the tier price</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-2">
            {data.includedInTierPrice.map((n) => (
              <li key={n.slug}>
                <span className="text-ink">{n.title}.</span> {n.body}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h4 className="text-sm font-medium text-ink">Billed separately</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-2">
            {data.billedSeparately.map((n) => (
              <li key={n.slug}>
                <span className="text-ink">{n.title}.</span> {n.body}
              </li>
            ))}
          </ul>
          {data.notIncluded.map((n) => (
            <p key={n.slug} className="mt-5 rounded-2xl border border-warn/25 bg-warn/[0.07] px-4 py-3 text-sm text-ink-2">
              <span className="text-warn">{n.title}: </span>
              {n.body}
            </p>
          ))}
        </Panel>
      </div>
      {data.definitions.map((d) => (
        <p key={d.slug} className="mt-5 text-sm leading-relaxed text-ink-2">
          <span className="font-medium text-ink">{d.title}: </span>
          {d.body}
        </p>
      ))}
    </div>
  );
}

export function CatalogSection({ data }: { data: Catalog }) {
  return (
    <Section
      id="catalog"
      index="02 · SERVICE CATALOG"
      title="Three tiers, one SLA, and every add-on priced upfront."
      lead="Choose how Vyantric operates your security — from a fully managed SOC to a dedicated sovereign deployment."
    >
      <Reveal direction="up" delay={60}>
        <Tabs
          label="Service catalog"
          items={[
            { id: "packages", label: "Packages", content: <Packages data={data} /> },
            { id: "services", label: "Operated services", content: <Services data={data} /> },
            { id: "models", label: "Consumption models", content: <Models data={data} /> },
            { id: "addons", label: "Add-ons & billing", content: <Addons data={data} /> },
          ]}
        />
      </Reveal>
    </Section>
  );
}
