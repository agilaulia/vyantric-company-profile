import Link from "next/link";
import { Reveal, ScrollProgress } from "@/components/ui/motion";

const links = [
  { href: "/#profile", label: "Profile" },
  { href: "/#catalog", label: "Catalog" },
  { href: "/#operations", label: "Operations" },
  { href: "/#sla", label: "SLA" },
  { href: "/#scenarios", label: "Scenarios" },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id="vyLogoGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#62d3da" />
            <stop offset="1" stopColor="#5b8def" />
          </linearGradient>
        </defs>
        <rect width="24" height="24" rx="8" fill="url(#vyLogoGrad)" />
        <g fill="#04161a">
          <path d="M12 4.5a7.5 7.5 0 0 1 6.5 3.75L12 12z" />
          <path d="M18.5 8.25A7.5 7.5 0 0 1 18.5 15.75L12 12z" opacity=".85" />
          <path d="M18.5 15.75A7.5 7.5 0 0 1 12 19.5V12z" opacity=".7" />
          <path d="M12 19.5a7.5 7.5 0 0 1-6.5-3.75L12 12z" opacity=".55" />
          <path d="M5.5 15.75a7.5 7.5 0 0 1 0-7.5L12 12z" opacity=".4" />
        </g>
      </svg>
      <span className="text-sm font-semibold tracking-[0.2em] text-ink">VYANTRIC</span>
    </span>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-3 z-30 px-3 sm:px-6">
      <div className="relative mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-white/10 bg-canvas/70 pl-5 pr-2 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        <Link href="/" aria-label="Vyantric home" className="transition-opacity hover:opacity-90">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm text-ink-2 transition-colors duration-200 hover:bg-white/[0.06] hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/#assessment" className="btn btn-primary btn-sm">
          Request assessment
        </Link>
        <ScrollProgress />
      </div>
    </header>
  );
}

export function Footer({ legalName, address, email, phone }: { legalName: string; address: string; email: string; phone: string }) {
  return (
    <footer className="relative overflow-hidden rounded-t-[2.5rem] border-t border-white/10 bg-band">
      <div aria-hidden className="section-edge" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[40rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
      />
      <Reveal direction="up" duration={600}>
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-2">
              Managed cyber defense and resilience. Detect. Respond. Reduce. Report.
            </p>
          </div>
          <div className="text-sm leading-relaxed text-ink-2">
            <p className="font-medium text-ink">Jakarta Office</p>
            <p className="mt-3">{address}</p>
          </div>
          <div className="text-sm leading-relaxed text-ink-2">
            <p className="font-medium text-ink">Contact</p>
            <p className="mt-3">
              <a className="transition-colors hover:text-accent-hover" href={`mailto:${email}`}>
                {email}
              </a>
            </p>
            <p>{phone}</p>
          </div>
        </div>
      </Reveal>
      <div className="relative border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-5 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} {legalName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy-policy" className="transition-colors duration-200 hover:text-ink">
              Privacy Policy
            </Link>
            <Link href="/terms-of-use" className="transition-colors duration-200 hover:text-ink">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
