import Link from "next/link";

const links = [
  { href: "#profile", label: "Profile" },
  { href: "#catalog", label: "Catalog" },
  { href: "#operations", label: "Operations" },
  { href: "#sla", label: "SLA" },
  { href: "#scenarios", label: "Scenarios" },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" rx="5" fill="#e8edf4" />
        <g fill="#0a0f18">
          <path d="M12 4.5a7.5 7.5 0 0 1 6.5 3.75L12 12z" />
          <path d="M18.5 8.25A7.5 7.5 0 0 1 18.5 15.75L12 12z" opacity=".85" />
          <path d="M18.5 15.75A7.5 7.5 0 0 1 12 19.5V12z" opacity=".7" />
          <path d="M12 19.5a7.5 7.5 0 0 1-6.5-3.75L12 12z" opacity=".55" />
          <path d="M5.5 15.75a7.5 7.5 0 0 1 0-7.5L12 12z" opacity=".4" />
        </g>
      </svg>
      <span className="text-sm font-semibold tracking-[0.18em] text-ink">VYANTRIC</span>
    </span>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Vyantric home">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink">
              {l.label}
            </a>
          ))}
          <Link href="/api-docs" className="text-sm text-ink-2 transition-colors hover:text-ink">
            API Docs
          </Link>
        </nav>
        <a
          href="#assessment"
          className="rounded bg-accent px-3.5 py-1.5 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-hover"
        >
          Request assessment
        </a>
      </div>
    </header>
  );
}

export function Footer({ legalName, address, email, phone }: { legalName: string; address: string; email: string; phone: string }) {
  return (
    <footer className="border-t border-line bg-band">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-2">
            Managed cyber defense and resilience. Detect. Respond. Reduce. Report.
          </p>
        </div>
        <div className="text-sm leading-relaxed text-ink-2">
          <p className="font-medium text-ink">Jakarta Office</p>
          <p className="mt-2">{address}</p>
        </div>
        <div className="text-sm leading-relaxed text-ink-2">
          <p className="font-medium text-ink">Contact</p>
          <p className="mt-2">
            <a className="hover:text-ink" href={`mailto:${email}`}>
              {email}
            </a>
          </p>
          <p>{phone}</p>
          <p className="mt-4">
            <Link href="/api-docs" className="hover:text-ink">
              API documentation
            </Link>
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-4 text-xs text-ink-3 sm:px-8">
          © {new Date().getFullYear()} {legalName}. Proprietary &amp; Confidential. Technical-test build; content derived from the Vyantric Company Profile.
        </p>
      </div>
    </footer>
  );
}
