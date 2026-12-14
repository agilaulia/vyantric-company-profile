import { Badge } from "@/components/ui/primitives";

export type SlaHighlight = { label: string; value: string };

export function Hero({ tagline, summary, highlights }: { tagline: string; summary: string; highlights: SlaHighlight[] }) {
  return (
    <section className="bg-canvas">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div>
          <p className="animate-hero-in font-mono text-xs tracking-wider text-accent" style={{ animationDelay: "0ms" }}>
            MANAGED SECURITY SERVICES · INDONESIA
          </p>
          <h1
            className="animate-hero-in mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl"
            style={{ animationDelay: "90ms" }}
          >
            {tagline}
          </h1>
          <p
            className="animate-hero-in mt-5 max-w-xl text-base leading-relaxed text-ink-2"
            style={{ animationDelay: "180ms" }}
          >
            {summary}
          </p>
          <div className="animate-hero-in mt-6 flex flex-wrap gap-2" style={{ animationDelay: "260ms" }}>
            {["24/7 SOC & MDR", "Vendor-agnostic", "Evidence-ready", "ASEAN-based operations"].map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
          <div className="animate-hero-in mt-8 flex flex-wrap gap-3" style={{ animationDelay: "340ms" }}>
            <a
              href="#assessment"
              className="rounded bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition-all duration-200 hover:-translate-y-px hover:bg-accent-hover active:translate-y-0"
            >
              Start with an assessment
            </a>
            <a
              href="#catalog"
              className="rounded border border-line-strong px-5 py-2.5 text-sm font-medium text-ink transition-all duration-200 hover:-translate-y-px hover:bg-panel active:translate-y-0"
            >
              Explore services
            </a>
          </div>
        </div>

        <aside
          aria-label="Contractual service levels"
          className="animate-hero-in rounded-md border border-line bg-panel transition-colors duration-300 hover:border-line-strong"
          style={{ animationDelay: "220ms" }}
        >
          <div className="border-b border-line px-5 py-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-3">Contractual service levels</p>
          </div>
          <dl className="divide-y divide-line">
            {highlights.map((h) => (
              <div key={h.label} className="flex items-baseline justify-between gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-panel-hover/50">
                <dt className="text-sm text-ink-2">{h.label}</dt>
                <dd className="font-mono text-sm text-ink">{h.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}
