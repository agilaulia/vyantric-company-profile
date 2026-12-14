import type { ReactNode } from "react";
import { Reveal, ScrollFloat } from "@/components/ui/motion";

export function Section({
  id,
  index,
  title,
  lead,
  band = false,
  children,
}: {
  id: string;
  index: string;
  title: string;
  lead?: string;
  band?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`relative overflow-x-clip ${band ? "bg-band" : "bg-canvas"}`}>
      <div aria-hidden className="section-edge" />
      {band && <div aria-hidden className="section-glow" />}
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <ScrollFloat speed={10}>
          <Reveal direction="up" duration={600} className="mb-12 max-w-3xl">
            <span className="chip">
              <span className="chip-dot" aria-hidden />
              {index}
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h2>
            {lead && <p className="mt-4 text-base leading-relaxed text-ink-2">{lead}</p>}
          </Reveal>
        </ScrollFloat>
        {children}
      </div>
    </section>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`surface p-6 ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" }) {
  const styles =
    tone === "accent"
      ? "border-accent/40 bg-accent/10 text-accent-hover"
      : "border-line-strong bg-white/[0.03] text-ink-2";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wide ${styles}`}
    >
      {children}
    </span>
  );
}

export function IconBox({ children }: { children: ReactNode }) {
  return <span className="icon-box">{children}</span>;
}

export function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`arrow ${className}`} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l7 3v5c0 4.6-2.9 8.2-7 10-4.1-1.8-7-5.4-7-10V6l7-3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9 12l2 2 4-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
