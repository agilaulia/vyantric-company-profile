"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/ui/motion";
import { Badge, Section } from "@/components/ui/primitives";

export type Scenario = {
  slug: string;
  industry: string;
  title: string;
  problem: string;
  solution: string;
  result: string;
  indicativePackage: { code: string; name: string } | null;
};

const labelFor = (industry: string) =>
  industry
    .toLowerCase()
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

export function ScenariosSection({ initial }: { initial: Scenario[] }) {
  const industries = [...new Set(initial.map((s) => s.industry))];
  const [selected, setSelected] = useState<string>("ALL");
  const [filteredItems, setFilteredItems] = useState<Scenario[]>(initial);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const requestId = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  const handleSelect = (industry: string) => {
    if (industry === selected && state !== "error") return;
    setSelected(industry);
    controllerRef.current?.abort();

    if (industry === "ALL") {
      requestId.current += 1;
      setState("idle");
      return;
    }

    const id = ++requestId.current;
    const controller = new AbortController();
    controllerRef.current = controller;
    setState("loading");

    fetch(`/api/v1/scenarios?industry=${encodeURIComponent(industry)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((body) => {
        if (id !== requestId.current) return; // a newer filter click superseded this one
        setFilteredItems(body.data);
        setState("idle");
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (id === requestId.current) setState("error");
      });
  };

  const items = selected === "ALL" ? initial : filteredItems;

  return (
    <Section
      id="scenarios"
      index="05 · INDUSTRY SCENARIOS"
      title="How it works on real scenarios."
      lead="Most breaches follow the same path — phishing or stolen credentials, quiet lateral movement, then ransomware or data theft. Vyantric watches the whole chain."
      band
    >
      <Reveal direction="up" delay={40}>
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter scenarios by industry">
          {["ALL", ...industries].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSelect(i)}
              aria-pressed={selected === i}
              className={`rounded border px-3 py-1.5 text-sm transition-all duration-200 ${
                selected === i ? "border-accent bg-accent/10 text-ink" : "border-line-strong text-ink-2 hover:border-accent/50 hover:text-ink"
              }`}
            >
              {i === "ALL" ? "All industries" : labelFor(i)}
            </button>
          ))}
        </div>
      </Reveal>

      <div aria-live="polite">
        {state === "error" && <p className="text-sm text-danger">Could not load scenarios. Please try again.</p>}
        {state === "loading" && <p className="text-sm text-ink-3">Loading…</p>}
      </div>

      <Reveal direction="up" delay={100}>
        <div className={`grid gap-4 transition-opacity duration-200 lg:grid-cols-3 ${state === "loading" ? "opacity-50" : ""}`}>
          {items.map((s, idx) => (
            <article
              key={`${selected}-${s.slug}`}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="animate-panel-in flex flex-col rounded-md border border-line bg-panel p-5 transition-[transform,border-color,background-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-line-strong hover:bg-panel-hover/60"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-medium text-ink">{s.title}</h3>
                {s.indicativePackage && <Badge>{s.indicativePackage.code}</Badge>}
              </div>
              {(
                [
                  ["Problem", s.problem],
                  ["Solution", s.solution],
                  ["Result", s.result],
                ] as const
              ).map(([label, text]) => (
                <div key={label} className="mt-4 border-t border-line pt-3 first-of-type:mt-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent">{label}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{text}</p>
                </div>
              ))}
            </article>
          ))}
          {items.length === 0 && state === "idle" && <p className="text-sm text-ink-2">No scenarios for this industry yet.</p>}
        </div>
      </Reveal>
    </Section>
  );
}
