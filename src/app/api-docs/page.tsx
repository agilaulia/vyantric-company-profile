import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/chrome";
import { endpoints } from "@/server/lib/openapi";

export const metadata: Metadata = { title: "API Reference — Vyantric" };

const sample = `curl -X POST http://localhost:3000/api/v1/assessments \\
  -H "Content-Type: application/json" \\
  -d '{
    "fullName": "Budi Santoso",
    "workEmail": "budi@banknusantara.co.id",
    "companyName": "PT Bank Nusantara Digital",
    "industry": "FINANCIAL_SERVICES",
    "endpointRange": "BETWEEN_201_500",
    "siteCount": 3,
    "isRegulatedEntity": true,
    "preferredModel": "MANAGED_SOC",
    "currentMaturity": "LIMITED_IT_TEAM",
    "assessmentScopes": ["DISCOVERY_CRITICAL_ASSET", "IR_COMPLIANCE_GAP"],
    "consentToContact": true
  }'`;

export default function ApiDocs() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Back to site">
            <Logo />
          </Link>
          <a href="/api/v1/openapi" className="text-sm text-accent hover:text-accent-hover">
            openapi.json
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <p className="font-mono text-xs text-accent">API REFERENCE · v1</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Vyantric Company Profile API</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-2">
          REST + JSON. Every response uses one envelope so clients can handle success and failure uniformly.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <pre className="overflow-x-auto rounded-md border border-line bg-panel p-4 font-mono text-xs leading-relaxed text-ink-2">{`// success
{ "success": true, "message": "…", "data": …, "meta": { "timestamp": "…" } }`}</pre>
          <pre className="overflow-x-auto rounded-md border border-line bg-panel p-4 font-mono text-xs leading-relaxed text-ink-2">{`// error
{ "success": false, "message": "Validation failed",
  "error": { "code": "VALIDATION_ERROR",
             "details": [{ "field": "workEmail", "message": "…" }] } }`}</pre>
        </div>

        <h2 className="mb-4 mt-12 text-lg font-medium text-ink">Endpoints</h2>
        <ul className="space-y-3">
          {endpoints.map((e) => (
            <li key={`${e.method}${e.path}`} className="rounded-md border border-line bg-panel p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded px-2 py-0.5 font-mono text-xs ${e.method === "POST" ? "bg-warn/15 text-warn" : "bg-accent/15 text-accent"}`}>{e.method}</span>
                <code className="font-mono text-sm text-ink">{e.path}</code>
                {e.auth && <span className="rounded border border-line-strong px-2 py-0.5 font-mono text-[11px] text-ink-2">{e.auth}</span>}
              </div>
              <p className="mt-2 text-sm text-ink-2">{e.summary}</p>
              {e.params && (
                <ul className="mt-3 space-y-1 border-t border-line pt-3 text-xs text-ink-2">
                  {e.params.map((p) => (
                    <li key={p.name}>
                      <code className="font-mono text-ink">{p.name}</code> <span className="text-ink-3">({p.in})</span> — {p.description}
                      {p.schema.enum && <span className="text-ink-3"> · {p.schema.enum.join(" | ")}</span>}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 font-mono text-[11px] text-ink-3">
                {Object.entries(e.responses)
                  .map(([c, d]) => `${c} ${d}`)
                  .join("  ·  ")}
              </p>
            </li>
          ))}
        </ul>

        <h2 className="mb-4 mt-12 text-lg font-medium text-ink">Example</h2>
        <pre className="overflow-x-auto rounded-md border border-line bg-panel p-4 font-mono text-xs leading-relaxed text-ink-2">{sample}</pre>
      </main>
    </div>
  );
}
