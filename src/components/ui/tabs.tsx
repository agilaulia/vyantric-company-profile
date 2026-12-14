"use client";

import { useId, useState, type ReactNode } from "react";

export type TabItem = { id: string; label: string; content: ReactNode };

/** Accessible tab switcher (WAI-ARIA tabs pattern, arrow-key navigation) styled as a segmented pill control. */
export function Tabs({ items, label }: { items: TabItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);
  const uid = useId();

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    setActive(items[next].id);
    document.getElementById(`${uid}-tab-${items[next].id}`)?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex max-w-full flex-wrap gap-1 rounded-[1.75rem] border border-white/10 bg-white/[0.035] p-1.5 backdrop-blur sm:rounded-full"
      >
        {items.map((t, i) => {
          const selected = t.id === active;
          return (
            <button
              key={t.id}
              id={`${uid}-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${uid}-panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(t.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`rounded-full px-4 py-2 text-sm transition-all duration-300 ${
                selected
                  ? "bg-gradient-to-br from-accent/25 to-accent-2/20 text-ink shadow-[inset_0_0_0_1px_rgba(98,211,218,0.35),0_8px_20px_-10px_rgba(63,193,201,0.6)]"
                  : "text-ink-2 hover:bg-white/[0.06] hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      {items.map((t) => (
        <div
          key={t.id}
          id={`${uid}-panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${t.id}`}
          hidden={t.id !== active}
          className="pt-8"
        >
          {t.id === active ? <div className="animate-panel-in">{t.content}</div> : null}
        </div>
      ))}
    </div>
  );
}
