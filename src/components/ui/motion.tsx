"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Direction = "up" | "down" | "left" | "right" | "fade";

export function Reveal({
  children,
  className = "",
  direction = "up",
  delay = 0,
  duration = 650,
  once = false,
}: {
  children: ReactNode;
  className?: string;
  direction?: Direction;
  delay?: number;
  duration?: number;
  once?: boolean;
}) {
  // Static outer wrapper prevents transform from shifting the observed box (zero edge flicker).
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [exitSide, setExitSide] = useState<"below" | "above">("below");

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(el);
          } else if (!once) {
            setExitSide(entry.boundingClientRect.top < 0 ? "above" : "below");
            setVisible(false);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -28px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const effectiveDirection: Direction =
    direction === "up" && exitSide === "above" ? "down" : direction;

  const style: CSSProperties = {
    transitionDelay: `${delay}ms`,
    transitionDuration: `${duration}ms`,
  };

  return (
    <div ref={outerRef} className={className}>
      <div
        data-reveal={effectiveDirection}
        data-visible={visible ? "true" : "false"}
        style={style}
        className="reveal h-full"
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Continuous scroll-linked vertical drift (GPU-composited translate3d).
 * Moves smoothly in real time as the user scrolls through the viewport.
 */
export function ScrollFloat({
  children,
  className = "",
  speed = 18,
  desktopOnly = false,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
  desktopOnly?: boolean;
}) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      raf = 0;
      if (reduced.matches || (desktopOnly && window.innerWidth < 1024)) {
        inner.style.transform = "translate3d(0, 0, 0)";
        return;
      }
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Only compute when near or inside the viewport
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const centerRatio = ((rect.top + rect.height / 2) / vh - 0.5) * 2;
      const clamped = Math.max(-1, Math.min(1, centerRatio));
      const offset = clamped * speed;
      inner.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [speed, desktopOnly]);

  return (
    <div ref={outerRef} className={className}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-10 bottom-0 h-[2px] overflow-hidden rounded-full bg-transparent">
      <div
        ref={barRef}
        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent to-accent-2 transition-transform duration-75 ease-out will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
