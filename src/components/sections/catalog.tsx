import { Reveal } from "@/components/ui/motion";
import { Badge, Panel, Section } from "@/components/ui/primitives";
import { Tabs } from "@/components/ui/tabs";
import type { getCatalog } from "@/server/services/catalog.service";

type Catalog = Awaited<ReturnType<typeof getCatalog>>;

function Packages({ data }: { data: Catalog }) {
  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-3">
        {data.packages.map((p, idx) => (
          <div key={p.code} className="animate-panel-in h-full" style={{ animationDelay: `${idx * 70}ms` }}>
            <Panel className="flex h-full flex-col">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-medium text-ink">{p.name}</h4>
                <Badge tone={p.code === "SOVEREIGN" ? "accent" : "neutral"}>{p.code}</Badge>
              </div>
              <p className="mt-2 text-sm text-ink-2">
                <span className="text-ink-3">For: </span>
                {p.targetAudience}
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3 text-xs">
                <div>
                  <dt className="text-ink-3">Endpoints</dt>
                  <dd className="mt-0.5 font-mono text-ink">{p.maxEndpoints ? `≤ ${p.maxEndpoints}` : "Per scope"}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Log sources</dt>
                  <dd className="mt-0.5 font-mono text-ink">{p.logSourcesLimit ? `≤ ${p.logSourcesLimit}` : "Per scope"}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Packet capture</dt>
                  <dd className="mt-0.5 font-mono text-ink">{p.packetRetention.replace(" retention", "")}</dd>
                </div>
              </dl>
              <ul className="mt-4 space-y-2 text-sm text-ink-2">
                {(p.features as string[]).map((f) => (
                  <li key={f} className="flex gap-2">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {f}
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-ink-2">All tiers include the same contractual SLA. Final scope is agreed per engagement.</p>
    </div>
  );
}

function Services({ data }: { data: Catalog }) {
  return (
    <div>
      <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {data.services.map((s) => (
          <div key={s.slug} className="bg-panel p-5 transition-colors duration-200 hover:bg-panel-hover/60">
            <h4 className="text-[15px] font-medium text-ink">{s.name}</h4>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{s.summary}</p>
            <p className="mt-3 font-mono text-[11px] text-ink-3">
              {data.packages
                .filter((p) => p.includedServices.some((i) => i.slug === s.slug))
                .map((p) => p.code)
                .join(" · ")}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-3">Tier mapping shown above each service is indicative; scope is confirmed per engagement.</p>
    </div>
  );
}

function Models({ data }: { data: Catalog }) {
  return (
    <div>
      <p className="mb-4 max-w-2xl text-sm text-ink-2">
        Every model integrates with your existing firewall, EDR, NDR, IAM, cloud and monitoring tools. Deployment model and data-residency
        options are agreed per engagement.
      </p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.consumptionModels.map((m, idx) => (
          <div key={m.slug} className="animate-panel-in h-full" style={{ animationDelay: `${idx * 60}ms` }}>
            <Panel className="h-full">
              <h4 className="text-[15px] font-medium text-ink">{m.name}</h4>
              <p className="mt-1 text-xs text-ink-3">Operated by: {m.operatedBy}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{m.description}</p>
            </Panel>
          </div>
        ))}
      </div>
    </div>
  );
}

function Addons({ data }: { data: Catalog }) {
  return (
    <div>
      <p className="mb-4 text-sm text-ink-2">Every add-on is billed at a unit rate stated upfront — nothing appears later.</p>
      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-panel text-xs text-ink-3">
            <tr>
              <th className="px-4 py-2.5 font-medium">Add-on</th>
              <th className="px-4 py-2.5 font-medium">Billing basis</th>
              <th className="px-4 py-2.5 font-medium">When it applies</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.addons.map((a) => (
              <tr key={a.slug} className="transition-colors duration-150 hover:bg-panel/60">
                <td className="px-4 py-3 font-medium text-ink">{a.name}</td>
                <td className="px-4 py-3 text-ink-2">{a.billingBasis}</td>
                <td className="px-4 py-3 text-ink-2">{a.appliesWhen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Panel>
          <h4 className="text-sm font-medium text-ink">Included in the tier price</h4>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            {data.includedInTierPrice.map((n) => (
              <li key={n.slug}>
                <span className="text-ink">{n.title}.</span> {n.body}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h4 className="text-sm font-medium text-ink">Billed separately</h4>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            {data.billedSeparately.map((n) => (
              <li key={n.slug}>
                <span className="text-ink">{n.title}.</span> {n.body}
              </li>
            ))}
          </ul>
          {data.notIncluded.map((n) => (
            <p key={n.slug} className="mt-4 border-t border-line pt-3 text-sm text-ink-2">
              <span className="text-warn">{n.title}: </span>
              {n.body}
            </p>
          ))}
        </Panel>
      </div>
      {data.definitions.map((d) => (
        <p key={d.slug} className="mt-4 text-sm leading-relaxed text-ink-2">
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
