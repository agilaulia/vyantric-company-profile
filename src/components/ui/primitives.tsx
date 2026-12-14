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
    <section id={id} className={`overflow-x-clip border-t border-line ${band ? "bg-band" : "bg-canvas"}`}>
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <ScrollFloat speed={10}>
          <Reveal direction="up" duration={600} className="mb-10 max-w-3xl">
            <p className="font-mono text-xs tracking-wider text-accent">{index}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h2>
            {lead && <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{lead}</p>}
          </Reveal>
        </ScrollFloat>
        {children}
      </div>
    </section>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-md border border-line bg-panel p-5 transition-[transform,border-color,background-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-line-strong hover:bg-panel-hover/60 ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" }) {
  const styles =
    tone === "accent" ? "border-accent/40 text-accent" : "border-line-strong text-ink-2";
  return (
    <span className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide ${styles}`}>
      {children}
    </span>
  );
}
