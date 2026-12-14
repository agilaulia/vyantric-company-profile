import { Reveal, ScrollFloat } from "@/components/ui/motion";
import { ArrowIcon } from "@/components/ui/primitives";

export type SlaHighlight = { label: string; value: string };

export function Hero({ tagline, summary, highlights }: { tagline: string; summary: string; highlights: SlaHighlight[] }) {
  return (
    <section className="relative -mt-[4.5rem] overflow-hidden bg-canvas pt-[4.5rem]">
      <div aria-hidden className="hero-aurora" />
      <div aria-hidden className="hero-grid" />
      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <ScrollFloat speed={14} desktopOnly>
          <Reveal direction="up" duration={650}>
            <span className="chip">
              <span className="chip-dot" aria-hidden />
              MANAGED SECURITY SERVICES · INDONESIA
            </span>
            <h1 className="text-gradient mt-6 pb-1 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              {tagline}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">{summary}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {["24/7 SOC & MDR", "Vendor-agnostic", "Evidence-ready", "ASEAN-based operations"].map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-ink-2 backdrop-blur"
                >
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#assessment" className="btn btn-primary">
                Start with an assessment
                <ArrowIcon />
              </a>
              <a href="#catalog" className="btn btn-ghost">
                Explore services
              </a>
            </div>
          </Reveal>
        </ScrollFloat>

        <ScrollFloat speed={-22} desktopOnly>
          <Reveal direction="left" delay={140} duration={700}>
            <aside aria-label="Contractual service levels" className="surface-glass p-2">
              <div className="flex items-center gap-2.5 px-5 pb-3 pt-4">
                <span className="chip-dot" aria-hidden />
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-2">Contractual service levels</p>
              </div>
              <dl className="space-y-1.5 pb-1">
                {highlights.map((h) => (
                  <div
                    key={h.label}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-white/[0.035] px-4 py-3.5 transition-colors duration-200 hover:bg-white/[0.075]"
                  >
                    <dt className="text-sm text-ink-2">{h.label}</dt>
                    <dd className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-sm text-accent-hover">
                      {h.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </Reveal>
        </ScrollFloat>
      </div>
    </section>
  );
}
