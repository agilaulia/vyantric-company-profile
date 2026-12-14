"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Reveal, ScrollFloat } from "@/components/ui/motion";
import { Badge, Section } from "@/components/ui/primitives";

type ApiError = { field?: string; message: string };
type Result = {
  referenceCode: string;
  status: string;
  readinessTier: string;
  recommendation: {
    package: { code: string; name: string; targetAudience: string };
    reasons: string[];
    estimatedAddons: { slug: string; name: string; quantity: number; billingBasis: string }[];
    disclaimer: string;
  };
  nextStep: string;
};

const INDUSTRIES = [
  ["FINANCIAL_SERVICES", "Financial Services"],
  ["MANUFACTURING", "Manufacturing & Industrial"],
  ["LOGISTICS", "Logistics & Supply Chain"],
  ["HEALTHCARE", "Healthcare"],
  ["SMART_CITIES_PUBLIC_SECTOR", "Smart Cities & Public Sector"],
  ["ENTERPRISE_GROUP", "Enterprise Group / Holding"],
  ["OTHER", "Other"],
] as const;

const ENDPOINTS = [
  ["UP_TO_200", "Up to 200"],
  ["BETWEEN_201_500", "201 – 500"],
  ["OVER_500", "More than 500"],
] as const;

const MODELS = [
  ["MANAGED_SOC", "Managed SOC"],
  ["HYBRID_SOC", "Hybrid SOC"],
  ["PRIVATE_DEDICATED", "Private / Dedicated"],
  ["CO_MANAGED_SOC", "Co-Managed SOC"],
  ["MULTI_SITE_COMMAND", "Multi-Site Command"],
  ["NOT_SURE", "Not sure yet"],
] as const;

const MATURITY = [
  ["NO_SECURITY_FUNCTION", "No internal security function"],
  ["LIMITED_IT_TEAM", "Limited IT staff, no dedicated security team"],
  ["INTERNAL_TEAM_NEEDS_247", "Internal security team that needs 24/7 coverage"],
] as const;

const SCOPES = [
  ["DISCOVERY_CRITICAL_ASSET", "Discovery & critical asset review"],
  ["TOOL_LOG_MAPPING", "Existing tool & log source mapping"],
  ["ATTACK_SURFACE_IDENTITY", "Attack surface & identity exposure review"],
  ["IR_COMPLIANCE_GAP", "Incident response & compliance evidence gap review"],
] as const;

const inputCls =
  "w-full rounded border border-line-strong bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none";

function Field({ label, name, error, hint, children }: { label: string; name: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink-3">{hint}</p>}
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function AssessmentSection({ office }: { office: { address: string; email: string; phone: string; contactName: string } }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [lookupCode, setLookupCode] = useState("");
  const [lookup, setLookup] = useState<string | null>(null);

  const err = (name: string) => errors[name];
  const ariaFor = (name: string) => ({ "aria-invalid": !!err(name), "aria-describedby": err(name) ? `${name}-error` : undefined });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError(null);

    const f = new FormData(e.currentTarget);
    const str = (k: string) => String(f.get(k) ?? "");
    const payload = {
      fullName: str("fullName"),
      workEmail: str("workEmail"),
      phone: str("phone") || undefined,
      companyName: str("companyName"),
      jobTitle: str("jobTitle") || undefined,
      industry: str("industry"),
      endpointRange: str("endpointRange"),
      siteCount: str("siteCount") === "" ? undefined : Number(str("siteCount")),
      isRegulatedEntity: f.get("isRegulatedEntity") === "on",
      preferredModel: str("preferredModel"),
      currentMaturity: str("currentMaturity"),
      assessmentScopes: f.getAll("assessmentScopes").map(String),
      notes: str("notes") || undefined,
      consentToContact: f.get("consentToContact") === "on",
    };

    try {
      const res = await fetch("/api/v1/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();

      if (res.status === 201) {
        setResult(body.data);
      } else if (res.status === 400 && body.error?.details) {
        const map: Record<string, string> = {};
        for (const d of body.error.details as ApiError[]) {
          const key = (d.field ?? "").split(".")[0] || "_form";
          map[key] ??= d.message;
        }
        setErrors(map);
        setFormError("Please fix the highlighted fields and submit again.");
      } else if (res.status === 429) {
        setFormError("Too many submissions from your network. Please wait a minute and try again.");
      } else {
        setFormError(body.message ?? "We could not submit your request. Please try again.");
      }
    } catch {
      setFormError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function onLookup(e: FormEvent) {
    e.preventDefault();
    setLookup("Checking…");
    try {
      const res = await fetch(`/api/v1/assessments/${encodeURIComponent(lookupCode.trim())}`);
      const body = await res.json();
      setLookup(
        res.ok
          ? `${body.data.referenceCode} · status ${body.data.status} · recommended ${body.data.recommendedPackage?.name ?? "n/a"}`
          : (body.error?.details?.[0]?.message ?? body.message),
      );
    } catch {
      setLookup("Network error.");
    }
  }

  return (
    <Section
      id="assessment"
      index="06 · CYBER RESILIENCE ASSESSMENT"
      title="Start with a Cyber Resilience Assessment."
      lead="Understand your exposure first — then deploy to your risk profile. Vyantric proposes a structured 2-week discovery before any SOC/MDR deployment."
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <ScrollFloat speed={-16} desktopOnly>
          <Reveal direction="right" delay={60}>
          <h3 className="text-sm font-medium text-ink">What the discovery covers</h3>
          <ol className="mt-4 divide-y divide-line rounded-md border border-line">
            {SCOPES.map(([, label], i) => (
              <li key={label} className="flex gap-3 px-4 py-3 text-sm text-ink-2 transition-colors duration-150 hover:bg-panel/60">
                <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                {label}
              </li>
            ))}
          </ol>
          <div className="mt-8 text-sm leading-relaxed text-ink-2">
            <p className="font-medium text-ink">{office.contactName}</p>
            <p>Vyantric</p>
            <p className="mt-2">{office.phone}</p>
            <p>{office.email}</p>
            <p className="mt-3">{office.address}</p>
          </div>
          </Reveal>
        </ScrollFloat>

        <ScrollFloat speed={12} desktopOnly>
          <Reveal direction="left" delay={140}>
        {result ? (
          <div className="animate-panel-in rounded-md border border-line bg-panel p-6" aria-live="polite">
            <p className="font-mono text-xs text-ok">REQUEST RECEIVED</p>
            <h3 className="mt-2 text-xl font-semibold text-ink">Your reference: <span className="font-mono">{result.referenceCode}</span></h3>
            <p className="mt-2 text-sm text-ink-2">{result.nextStep}</p>

            <div className="mt-5 rounded border border-line bg-canvas p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-ink-3">Indicative recommendation</p>
                <Badge tone="accent">{result.recommendation.package.code}</Badge>
              </div>
              <p className="mt-1 text-base font-medium text-ink">{result.recommendation.package.name}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-2">
                {result.recommendation.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              {result.recommendation.estimatedAddons.length > 0 && (
                <div className="mt-4 border-t border-line pt-3 text-sm text-ink-2">
                  <p className="text-ink">Likely add-ons</p>
                  <ul className="mt-1 space-y-1">
                    {result.recommendation.estimatedAddons.map((a) => (
                      <li key={a.slug}>
                        {a.name} × {a.quantity} — <span className="text-ink-3">{a.billingBasis}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-4 text-xs text-ink-3">{result.recommendation.disclaimer}</p>
            </div>

            <form onSubmit={onLookup} className="mt-6 flex flex-wrap gap-2">
              <label htmlFor="lookup" className="sr-only">
                Reference code
              </label>
              <input id="lookup" value={lookupCode} onChange={(e) => setLookupCode(e.target.value)} placeholder="VYN-CRA-2026-0001" className={`${inputCls} max-w-xs font-mono`} />
              <button className="rounded border border-line-strong px-3 py-2 text-sm text-ink hover:bg-panel-hover">Check status</button>
              {lookup && <p className="w-full text-xs text-ink-2">{lookup}</p>}
            </form>

            <button
              type="button"
              onClick={() => {
                setResult(null);
                setLookup(null);
              }}
              className="mt-6 text-sm text-accent hover:text-accent-hover"
            >
              Submit another request
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="rounded-md border border-line bg-panel p-6">
            {formError && (
              <p role="alert" className="mb-5 rounded border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-ink">
                {formError}
              </p>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" name="fullName" error={err("fullName")}>
                <input id="fullName" name="fullName" autoComplete="name" className={inputCls} {...ariaFor("fullName")} />
              </Field>
              <Field label="Business email" name="workEmail" error={err("workEmail")}>
                <input id="workEmail" name="workEmail" type="email" autoComplete="email" className={inputCls} {...ariaFor("workEmail")} />
              </Field>
              <Field label="Company" name="companyName" error={err("companyName")}>
                <input id="companyName" name="companyName" autoComplete="organization" className={inputCls} {...ariaFor("companyName")} />
              </Field>
              <Field label="Job title (optional)" name="jobTitle" error={err("jobTitle")}>
                <input id="jobTitle" name="jobTitle" autoComplete="organization-title" className={inputCls} {...ariaFor("jobTitle")} />
              </Field>
              <Field label="Phone (optional)" name="phone" error={err("phone")}>
                <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+62 …" className={inputCls} {...ariaFor("phone")} />
              </Field>
              <Field label="Industry" name="industry" error={err("industry")}>
                <select id="industry" name="industry" defaultValue="" className={inputCls} {...ariaFor("industry")}>
                  <option value="" disabled>Select…</option>
                  {INDUSTRIES.map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </Field>
              <Field label="Endpoints" name="endpointRange" error={err("endpointRange")}>
                <select id="endpointRange" name="endpointRange" defaultValue="" className={inputCls} {...ariaFor("endpointRange")}>
                  <option value="" disabled>Select…</option>
                  {ENDPOINTS.map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </Field>
              <Field label="Monitored sites" name="siteCount" error={err("siteCount")} hint="One site = one network location where telemetry is collected.">
                <input id="siteCount" name="siteCount" type="number" min={1} defaultValue={1} className={inputCls} {...ariaFor("siteCount")} />
              </Field>
              <Field label="Preferred model" name="preferredModel" error={err("preferredModel")}>
                <select id="preferredModel" name="preferredModel" defaultValue="" className={inputCls} {...ariaFor("preferredModel")}>
                  <option value="" disabled>Select…</option>
                  {MODELS.map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </Field>
              <Field label="Current security maturity" name="currentMaturity" error={err("currentMaturity")}>
                <select id="currentMaturity" name="currentMaturity" defaultValue="" className={inputCls} {...ariaFor("currentMaturity")}>
                  <option value="" disabled>Select…</option>
                  {MATURITY.map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </Field>
            </div>

            <label className="mt-5 flex items-start gap-2.5 text-sm text-ink-2">
              <input type="checkbox" name="isRegulatedEntity" className="mt-0.5 accent-[#3fb0b8]" />
              We are a regulated or supervised entity (e.g. OJK-supervised, government, SOE, critical infrastructure).
            </label>

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm text-ink">Assessment scope</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {SCOPES.map(([v, l]) => (
                  <label key={v} className="flex items-start gap-2.5 text-sm text-ink-2">
                    <input type="checkbox" name="assessmentScopes" value={v} className="mt-0.5 accent-[#3fb0b8]" />
                    {l}
                  </label>
                ))}
              </div>
              {err("assessmentScopes") && <p role="alert" className="mt-1 text-xs text-danger">{err("assessmentScopes")}</p>}
            </fieldset>

            <div className="mt-5">
              <Field label="Message (optional)" name="notes" error={err("notes")}>
                <textarea id="notes" name="notes" rows={4} maxLength={1000} placeholder="Tell us about your security operations requirements" className={inputCls} {...ariaFor("notes")} />
              </Field>
            </div>

            <label className="mt-5 flex items-start gap-2.5 text-sm text-ink-2">
              <input type="checkbox" name="consentToContact" className="mt-0.5 accent-[#3fb0b8]" />
              I agree that Vyantric may contact me about this assessment request.
            </label>
            {err("consentToContact") && <p role="alert" className="mt-1 text-xs text-danger">{err("consentToContact")}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 rounded bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition-all duration-200 hover:-translate-y-px hover:bg-accent-hover active:translate-y-0 disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Request assessment"}
            </button>
          </form>
        )}
          </Reveal>
        </ScrollFloat>
      </div>
    </Section>
  );
}
