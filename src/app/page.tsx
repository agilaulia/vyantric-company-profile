import { Footer, Navbar } from "@/components/layout/chrome";
import { AssessmentSection } from "@/components/sections/assessment";
import { CatalogSection } from "@/components/sections/catalog";
import { Hero } from "@/components/sections/hero";
import { MetricsSection } from "@/components/sections/metrics";
import { OperationsSection, type OperationsData } from "@/components/sections/operations";
import { ProfileSection } from "@/components/sections/profile";
import { ScenariosSection } from "@/components/sections/scenarios";
import { getCatalog } from "@/server/services/catalog.service";
import { getCompany } from "@/server/services/company.service";
import { getMetrics } from "@/server/services/metrics.service";
import { getOperations } from "@/server/services/operations.service";
import { listScenarios } from "@/server/services/scenarios.service";

// Content lives in PostgreSQL, so never prerender at build time.
export const dynamic = "force-dynamic";

async function loadContent() {
  try {
    const [company, catalog, operations, metrics, scenarios] = await Promise.all([
      getCompany(),
      getCatalog(),
      getOperations(),
      getMetrics(),
      listScenarios(),
    ]);
    if (!company.profile) throw new Error("Company profile missing — run `npm run db:seed`.");
    return { company, catalog, operations: operations as unknown as OperationsData, metrics, scenarios };
  } catch (err) {
    console.error("[page] failed to load content:", err);
    return null;
  }
}

type SlaRow = { serviceArea: string; measurement: string; high?: string | null; unified?: string | null };

export default async function Home() {
  const content = await loadContent();

  if (!content) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-2xl px-5 py-24 sm:px-8">
          <p className="font-mono text-xs text-warn">CONTENT UNAVAILABLE</p>
          <h1 className="mt-3 text-2xl font-semibold text-ink">The content database is not reachable or has not been seeded.</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Check <code className="font-mono text-ink">DATABASE_URL</code> / <code className="font-mono text-ink">DIRECT_URL</code> in <code className="font-mono text-ink">.env</code>, then run{" "}
            <code className="font-mono text-ink">npm run db:setup</code>. See the README for details.
          </p>
        </main>
      </>
    );
  }

  const { company, catalog, operations, metrics, scenarios } = content;
  const profile = company.profile!;
  const rows = metrics.sla.rows as SlaRow[];
  const find = (area: string, measurement: string) => rows.find((r) => r.serviceArea === area && r.measurement === measurement);
  const handover = operations.onboarding90Day.at(-1);

  const highlights = [
    { label: "SOC availability", value: find("Service availability", "SOC operation")?.unified ?? "—" },
    { label: "First response · high severity", value: find("Security monitoring & analysis", "First response")?.high ?? "—" },
    { label: "Helpdesk first response", value: find("Helpdesk", "First response")?.unified ?? "—" },
    { label: "On-site arrival", value: find("Incident response", "On-site arrival")?.unified ?? "—" },
    { label: handover ? `Onboarding · ${handover.title}` : "Onboarding", value: handover?.timeframe ?? "—" },
  ];

  return (
    <>
      <Navbar />
      <main>
        <Hero tagline={profile.tagline} summary={profile.positioning} highlights={highlights} />
        <ProfileSection data={company} />
        <CatalogSection data={catalog} />
        <OperationsSection data={operations} />
        <MetricsSection data={metrics} />
        <ScenariosSection initial={scenarios} />
        <AssessmentSection
          office={{ address: profile.officeAddress, email: profile.contactEmail, phone: profile.contactPhone, contactName: profile.contactName }}
        />
      </main>
      <Footer legalName={profile.legalName} address={profile.officeAddress} email={profile.contactEmail} phone={profile.contactPhone} />
    </>
  );
}
