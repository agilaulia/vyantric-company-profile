/**
 * Idempotent seeder. All content is mapped from the Vyantric Company Profile PDF
 * (33 pages). Safe to run repeatedly: unique-keyed rows are upserted, keyless
 * rows are replaced inside a transaction.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// 1. Company profile & core values
// ---------------------------------------------------------------------------

const company = {
  slug: "vyantric",
  brandName: "Vyantric",
  legalName: "PT Vyantric Teknologi Siber",
  tagline: "Continuous Cybersecurity Operations, Run for You.",
  summary:
    "Vyantric is a cybersecurity operations company. We own the client relationship, the SLA, the SOC operation, and the service outcome — end to end.",
  positioning:
    "Vyantric Managed Security Services: 24/7 SOC, MDR, Threat Intelligence, Incident Response and Compliance Reporting delivered as one managed operating model. Vendor-agnostic, evidence-ready, ASEAN-based operations.",
  website: "https://vyantric.com",
  contactName: "Alexander Sie To",
  contactEmail: "alex@vyantric.com",
  contactPhone: "+62 812 9655 6868",
  officeName: "Jakarta Office",
  officeAddress:
    "Indonesia Stock Exchange Building, Tower 1 Level 3 Suite 304, SCBD, Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan 12190",
};

type ValueSeed = {
  slug: string;
  category: "PILLAR" | "DIFFERENTIATOR" | "FRAMEWORK" | "COMPARISON" | "INDUSTRY";
  title: string;
  description: string;
};

const coreValues: ValueSeed[] = [
  // Who We Are (p.18)
  { slug: "pillar-security-operations", category: "PILLAR", title: "Security Operations", description: "SOC as a Service, MDR, Threat Hunting, Incident Response & Digital Forensics." },
  { slug: "pillar-intelligence-operations", category: "PILLAR", title: "Intelligence Operations", description: "Threat Intelligence, Dark Web Monitoring, Brand & Attack Surface Monitoring." },
  { slug: "pillar-infrastructure-protection", category: "PILLAR", title: "Infrastructure Protection", description: "Network, Cloud, Identity & Endpoint Security with Zero Trust Architecture." },
  { slug: "pillar-industrial-smart-ops", category: "PILLAR", title: "Industrial & Smart Ops", description: "OT/IoT Security, Smart City Security, Command Center Integration." },

  // Why Vyantric (p.17, p.22)
  { slug: "value-owns-the-outcome", category: "DIFFERENTIATOR", title: "Vyantric Owns the Outcome", description: "One accountable partner for monitoring, triage, response coordination, reporting, and governance. Not a tool. Not a reseller." },
  { slug: "value-vendor-agnostic", category: "DIFFERENTIATOR", title: "Vendor-Agnostic", description: "Works with the client's existing security stack. No forced tool replacement." },
  { slug: "value-evidence-first", category: "DIFFERENTIATOR", title: "Evidence-First", description: "Every validated case is built for investigation, audit, and management reporting." },
  { slug: "value-flexible-deployment", category: "DIFFERENTIATOR", title: "Flexible Deployment", description: "Managed, hybrid, private, co-managed, or multi-site — to match your risk profile and data-residency requirements." },
  { slug: "value-asean-based", category: "DIFFERENTIATOR", title: "ASEAN-Based, Enterprise-Ready", description: "Local operating context with global cybersecurity standards and flexible data-residency options." },
  { slug: "value-intelligence-driven", category: "DIFFERENTIATOR", title: "Intelligence-Driven", description: "Threat intelligence, dark web monitoring, and attack surface visibility to anticipate threats before they become incidents." },

  // Frameworks (p.7)
  { slug: "framework-iso-27001", category: "FRAMEWORK", title: "ISO/IEC 27001", description: "ISMS and security management." },
  { slug: "framework-iso-27035", category: "FRAMEWORK", title: "ISO/IEC 27035", description: "Incident management." },
  { slug: "framework-iso-22301", category: "FRAMEWORK", title: "ISO 22301", description: "Business continuity." },
  { slug: "framework-nist-csf", category: "FRAMEWORK", title: "NIST Cybersecurity Framework", description: "Identify, Protect, Detect, Respond, Recover." },
  { slug: "framework-cis-controls", category: "FRAMEWORK", title: "CIS Controls", description: "Prioritized security baseline." },
  { slug: "framework-mitre-attack", category: "FRAMEWORK", title: "MITRE ATT&CK", description: "Threat-informed detection mapping." },
  { slug: "framework-pci-dss", category: "FRAMEWORK", title: "PCI DSS", description: "Card-data protection where relevant." },
  { slug: "framework-soc2", category: "FRAMEWORK", title: "SOC 2", description: "Security, availability & confidentiality where relevant." },
  { slug: "framework-pdp", category: "FRAMEWORK", title: "PDP / Privacy Law", description: "Data protection & breach notification." },
  { slug: "framework-sector", category: "FRAMEWORK", title: "Sector-specific regulation", description: "Finance, health, energy, telco." },

  // Internal SOC vs Vyantric (p.24)
  { slug: "compare-setup-cost", category: "COMPARISON", title: "Setup Cost", description: "Internal SOC: USD 1M–5M+ upfront | Vyantric: Minimal upfront, opex model" },
  { slug: "compare-time-to-deploy", category: "COMPARISON", title: "Time to Deploy", description: "Internal SOC: 12–24 months to maturity | Vyantric: 90-day onboarding" },
  { slug: "compare-talent", category: "COMPARISON", title: "Talent", description: "Internal SOC: Difficult to hire, high attrition | Vyantric: Analysts and process included" },
  { slug: "compare-scalability", category: "COMPARISON", title: "Scalability", description: "Internal SOC: Complex and costly | Vyantric: Flexible package model" },
  { slug: "compare-reporting", category: "COMPARISON", title: "Reporting", description: "Internal SOC: Manual, inconsistent | Vyantric: Evidence-ready, board-ready" },

  // Industries We Serve (p.23)
  { slug: "industry-manufacturing", category: "INDUSTRY", title: "Manufacturing & Industrial", description: "Securing OT networks, production systems, and connected infrastructure." },
  { slug: "industry-logistics", category: "INDUSTRY", title: "Logistics & Supply Chain", description: "Protecting fleets, warehouses, platforms, and third-party integrations." },
  { slug: "industry-financial", category: "INDUSTRY", title: "Financial Services", description: "Reducing fraud, phishing, credential theft, and compliance risk." },
  { slug: "industry-healthcare", category: "INDUSTRY", title: "Healthcare", description: "Protecting patient data, medical systems, and operational continuity." },
  { slug: "industry-smart-cities", category: "INDUSTRY", title: "Smart Cities & Public Sector", description: "Cyber intelligence, AI-assisted monitoring, and command center integration." },
];

// ---------------------------------------------------------------------------
// 2. Catalog
// ---------------------------------------------------------------------------

const services = [
  { slug: "soc-24x7", category: "OPERATED", name: "24/7 SOC", summary: "Continuous monitoring and alert triage across all environments." },
  { slug: "mdr", category: "OPERATED", name: "MDR", summary: "Managed detection, investigation, and response support." },
  { slug: "threat-intelligence", category: "OPERATED", name: "Threat Intelligence", summary: "Threat context, indicators, actor tracking, dark web and attack surface monitoring." },
  { slug: "incident-response", category: "OPERATED", name: "Incident Response", summary: "Containment coordination, evidence collection, timeline, and post-incident report." },
  { slug: "compliance-evidence", category: "OPERATED", name: "Compliance Evidence", summary: "Monthly reports, incident register, SLA metrics, and audit-support evidence." },
  { slug: "continuous-improvement", category: "OPERATED", name: "Continuous Improvement", summary: "Detection tuning, playbook refinement, threat hunting, and maturity roadmap." },
];

const consumptionModels = [
  { slug: "managed-soc", name: "Managed SOC", operatedBy: "Vyantric Security Operations Team", description: "Centralized monitoring and triage. Fastest deployment, lowest overhead." },
  { slug: "hybrid-soc", name: "Hybrid SOC", operatedBy: "Vyantric Security Operations Team", description: "Client-side collectors on-site with Vyantric monitoring, triage & escalation." },
  { slug: "private-dedicated", name: "Private / Dedicated", operatedBy: "Vyantric Security Operations Team", description: "Dedicated SIEM/SOAR instance for strict data-segregation or regulated clients." },
  { slug: "co-managed-soc", name: "Co-Managed SOC", operatedBy: "Your team + Vyantric Security Operations Team", description: "Vyantric augments your internal team with monitoring, triage & response support." },
  { slug: "multi-site-command", name: "Multi-Site Command", operatedBy: "Vyantric Security Operations Team", description: "Unified security operations across branches, subsidiaries, facilities, or regions." },
];

type PackageSeed = {
  code: "ESSENTIAL" | "PRO" | "SOVEREIGN";
  slug: string;
  name: string;
  targetAudience: string;
  maxEndpoints: number | null;
  logSourcesLimit: number | null;
  packetRetention: string;
  dedicatedInstance: boolean;
  features: string[];
  serviceSlugs: string[];
};

const packages: PackageSeed[] = [
  {
    code: "ESSENTIAL",
    slug: "soc-essential",
    name: "Vyantric SOC Essential",
    targetAudience: "Organizations with no internal security function.",
    maxEndpoints: 200,
    logSourcesLimit: 20,
    packetRetention: "7-day retention",
    dedicatedInstance: false,
    features: [
      "24/7 SOC monitoring, triage and response",
      "Up to 200 endpoints · 20 log sources",
      "Traffic packet capture — 7-day retention",
      "Only analyst-verified incidents",
      "Board-ready monthly reporting",
      "One 10 Gbps sensor + 30 TB — included",
      "On-site DFIR, IR retainer, compliance support — included",
    ],
    serviceSlugs: ["soc-24x7", "incident-response", "compliance-evidence"],
  },
  {
    code: "PRO",
    slug: "mdr-pro",
    name: "Vyantric MDR Pro",
    targetAudience: "Limited IT staff, no dedicated security team.",
    maxEndpoints: 500,
    logSourcesLimit: 50,
    packetRetention: "30-day retention",
    dedicatedInstance: false,
    features: [
      "Everything in ESSENTIAL",
      "Up to 500 endpoints and 50 log sources",
      "Traffic packet capture — 30-day retention",
      "Quarterly threat hunting + IOC analysis",
      "Platform access for your own analysts",
    ],
    serviceSlugs: ["soc-24x7", "incident-response", "compliance-evidence", "mdr", "threat-intelligence", "continuous-improvement"],
  },
  {
    code: "SOVEREIGN",
    slug: "sovereign",
    name: "Vyantric Sovereign",
    targetAudience: "OJK-supervised entities, government agencies, SOEs, critical infrastructure.",
    maxEndpoints: null,
    logSourcesLimit: null,
    packetRetention: "Per contract",
    dedicatedInstance: true,
    features: [
      "Everything in PRO",
      "Dedicated platform instance — not shared",
      "500+ endpoints · log sources per scope",
      "Packet capture retention per contract",
    ],
    serviceSlugs: ["soc-24x7", "incident-response", "compliance-evidence", "mdr", "threat-intelligence", "continuous-improvement"],
  },
];

const addons = [
  { slug: "additional-site", name: "Additional Site", billingBasis: "+22% of tier price, per site.", appliesWhen: "Every second location onward. Includes one 30 TB sensor — no separate lease charge." },
  { slug: "additional-endpoints", name: "Additional Endpoints", billingBasis: "Per endpoint per year.", appliesWhen: "Above the tier limit — 200 for ESSENTIAL, 500 for PRO. SOVEREIGN has no cap." },
  { slug: "additional-log-sources", name: "Additional Log Sources", billingBasis: "Per source per year.", appliesWhen: "Above the tier limit — 20 for ESSENTIAL, 50 for PRO. SOVEREIGN per scope." },
  { slug: "sfp-throughput-card", name: "SFP Throughput Card", billingBasis: "Per Gbps per year.", appliesWhen: "Above the 10 Gbps already included on the bundled sensor." },
  { slug: "additional-storage", name: "Additional Storage", billingBasis: "Per TB per year.", appliesWhen: "Above 30 TB per sensor. Zero where you supply your own compatible NAS." },
  { slug: "additional-sensor", name: "Additional Sensor", billingBasis: "Per unit per year.", appliesWhen: "One sensor per site is included. Only units beyond that are billed." },
];

type NoteSeed = { slug: string; kind: "INCLUDED" | "BILLED_SEPARATELY" | "NOT_INCLUDED" | "DEFINITION"; title: string; body: string };

const catalogNotes: NoteSeed[] = [
  // Included in the tier price (p.13)
  { slug: "inc-monitoring", kind: "INCLUDED", title: "24/7 monitoring, triage and response", body: "Performed by Vyantric analysts." },
  { slug: "inc-packet-capture", kind: "INCLUDED", title: "Traffic packet capture", body: "At your tier's retention depth, with 30 TB of storage per sensor by default." },
  { slug: "inc-licences", kind: "INCLUDED", title: "Detection and threat intelligence licences", body: "Every detection and threat intelligence licence Vyantric uses." },
  { slug: "inc-onboarding", kind: "INCLUDED", title: "Onboarding and tuning", body: "Onboarding, log source integration and detection tuning within the tier limit." },
  { slug: "inc-sensor", kind: "INCLUDED", title: "One sensor per site", body: "One sensor at 10 Gbps + 30 TB storage per site — installation, faulty-unit replacement, refresh." },
  { slug: "inc-reporting", kind: "INCLUDED", title: "Reporting and quarterly review", body: "Board-ready monthly reporting and a quarterly review with your lead analyst." },
  { slug: "inc-sla-credits", kind: "INCLUDED", title: "Service credits", body: "Service credits when an SLA commitment is breached." },
  { slug: "inc-same-sla", kind: "INCLUDED", title: "Same contractual SLA on all tiers", body: "First response is the same on all three tiers. Final scope is agreed per engagement." },

  // Billed separately (p.13)
  { slug: "bill-travel", kind: "BILLED_SEPARATELY", title: "Travel and accommodation", body: "Outside Jabodetabek." },
  { slug: "bill-forensics", kind: "BILLED_SEPARATELY", title: "Specialist forensic hardware and third-party services", body: "Billed separately." },
  { slug: "bill-units", kind: "BILLED_SEPARATELY", title: "Endpoints and log sources above the tier limit", body: "Unit rates, locked in the contract." },
  { slug: "bill-hardware", kind: "BILLED_SEPARATELY", title: "Sensors, throughput and storage beyond defaults", body: "Sensors beyond one per site · throughput cards above 10 Gbps · storage above 30 TB." },
  { slug: "bill-sites", kind: "BILLED_SEPARATELY", title: "Additional sites", body: "+22% of the tier price, per site." },
  { slug: "bill-tax", kind: "BILLED_SEPARATELY", title: "PPN and PPh 23", body: "Taxes are billed separately." },

  // Not included at all (p.12)
  { slug: "excl-not-included", kind: "NOT_INCLUDED", title: "Not included at all", body: "Ransomware negotiation, legal counsel, bulk notification mailing, and recovery engineering. Stated upfront so they never surface as a surprise mid-incident." },

  // Definition (p.13)
  { slug: "def-one-site", kind: "DEFINITION", title: "What counts as one site", body: "One network location where we collect telemetry: one collection point, one sensor or one tap you provide. A head office is one site; a data centre is one site; a plant with a separate OT network is one site. Branches whose traffic backhauls to a monitored site are not counted separately — we bill the collection point, not the number of offices." },
];

// ---------------------------------------------------------------------------
// 3. Operations cycle & onboarding
// ---------------------------------------------------------------------------

const cycle = [
  ["Detect", "Across network, endpoint, cloud, identity, OT/IoT."],
  ["Triage", "Analyst-validated, prioritized by severity."],
  ["Investigate", "Root cause, affected assets, full evidence trail."],
  ["Respond", "Containment coordination and response actions."],
  ["Report", "Technical, executive, and compliance-ready outputs."],
  ["Improve", "Detection tuning, playbook refinement, maturity roadmap."],
];

const incidentWorkflow = [
  ["Detection", "Alert triggered by SIEM, EDR, NDR, or threat intelligence feed."],
  ["Triage", "Vyantric analyst reviews and prioritizes the alert."],
  ["Validation", "Analyst confirms whether the alert is a true positive."],
  ["Severity Assignment", "Incident classified by severity (P1–P4) and business impact."],
  ["Escalation", "Client notified per agreed escalation matrix."],
  ["Containment Recommendation", "Vyantric recommends containment actions."],
  ["Evidence Collection", "Full evidence trail preserved for investigation and audit."],
  ["Incident Report", "Detailed incident report delivered to client."],
  ["Lessons Learned", "Root cause and contributing factors documented."],
  ["Detection Improvement", "Detection rules and playbooks updated based on findings."],
];

const onboarding = [
  { phaseNumber: 1, timeframe: "Days 0–15", title: "Discovery", milestones: ["Critical asset mapping", "Risk baseline", "Existing tool review", "Log source prioritization"] },
  { phaseNumber: 2, timeframe: "Days 16–30", title: "Integration", milestones: ["Collector and integration setup", "Escalation matrix defined", "Initial detection rules activated", "Reporting format aligned"] },
  { phaseNumber: 3, timeframe: "Days 31–60", title: "Pilot Operations", milestones: ["Pilot monitoring begins", "Alert tuning and false-positive reduction", "Threat intelligence enrichment", "Incident workflow validation"] },
  { phaseNumber: 4, timeframe: "Days 61–90", title: "Operational Handover", milestones: ["Full operational coverage", "First executive report delivered", "SLA tracking begins", "Maturity roadmap presented", "Continuous improvement cycle starts"] },
];

const maturity = [
  { phaseNumber: 1, timeframe: "Months 1–3", title: "Foundation", milestones: ["SOC onboarding and log-source integration", "Critical asset visibility established", "Escalation matrix and playbooks activated", "First executive report delivered"] },
  { phaseNumber: 2, timeframe: "Months 4–6", title: "Strengthen", milestones: ["Detection tuning and false-positive reduction", "Threat intelligence enrichment integrated", "Vulnerability management integration", "First tabletop exercise conducted"] },
  { phaseNumber: 3, timeframe: "Months 7–9", title: "Deepen", milestones: ["Threat hunting program initiated", "Attack surface monitoring active", "Dark web monitoring active", "Advanced reporting and trend analysis"] },
  { phaseNumber: 4, timeframe: "Months 10–12", title: "Govern", milestones: ["Board-level resilience report delivered", "Compliance evidence pack compiled", "12-month maturity review completed", "Year-2 roadmap presented"] },
];

// ---------------------------------------------------------------------------
// 4. SLA & metrics (p.14, p.16, p.4, p.9)
// ---------------------------------------------------------------------------

const slaMetrics = [
  { serviceArea: "Security monitoring & analysis", measurement: "First response", lowTarget: "12 hours", mediumTarget: "2 hours", highTarget: "1 hour" },
  { serviceArea: "Security monitoring & analysis", measurement: "Updated analysis delivered", lowTarget: "72 hours", mediumTarget: "48 hours", highTarget: "12 hours" },
  { serviceArea: "Security monitoring & analysis", measurement: "Solution time", lowTarget: "Monthly report", mediumTarget: "72 hours", highTarget: "24 hours" },
  { serviceArea: "Security monitoring & analysis", measurement: "False positives per month", unifiedTarget: "Maximum 10" },
  { serviceArea: "Service availability", measurement: "SOC operation", unifiedTarget: "99.90%" },
  { serviceArea: "Service availability", measurement: "System / appliance", unifiedTarget: "99%" },
  { serviceArea: "Helpdesk", measurement: "First response", unifiedTarget: "5 minutes" },
  { serviceArea: "Incident response", measurement: "On-site arrival", unifiedTarget: "2 hours (Jabodetabek)" },
];

const successMetrics = [
  { metricType: "OUTCOME_GROUP", category: "Coverage", title: "Coverage", value: null, indicators: ["Critical asset visibility", "Log source coverage", "Endpoint / identity / network coverage"] },
  { metricType: "OUTCOME_GROUP", category: "Detection & Response", title: "Detection & Response", value: null, indicators: ["Mean Time to Detect (MTTD)", "Mean Time to Triage (MTTriage)", "Mean Time to Respond (MTTR)", "Validated incidents vs. false positives"] },
  { metricType: "OUTCOME_GROUP", category: "Risk Reduction", title: "Risk Reduction", value: null, indicators: ["Critical vulnerability remediation trend", "Attack surface reduction", "Incident playbook readiness"] },
  { metricType: "OUTCOME_GROUP", category: "Governance", title: "Governance", value: null, indicators: ["SLA compliance", "Executive report delivery", "Compliance evidence readiness", "Quarterly maturity improvement"] },

  { metricType: "EVIDENCE", category: "Per Case", title: "What Vyantric delivers per case", value: null, indicators: ["Confirmed incident, not raw alert", "Investigation timeline", "Affected assets and scope", "Severity and business impact assessment", "Response actions taken", "Root cause where available", "Recommended remediation"] },
  { metricType: "EVIDENCE", category: "Per Period", title: "What Vyantric delivers per period", value: null, indicators: ["SLA performance metrics", "Monthly executive cyber posture report", "Incident register and trend analysis", "Compliance evidence pack", "Vulnerability and exposure trends", "Continuous improvement roadmap"] },

  // Reference benchmarks (p.4) — the source slide says: verify before each client presentation.
  { metricType: "BENCHMARK", category: "Breach cost", title: "Global average cost of a data breach", value: "USD 4.99M", indicators: ["Source: IBM Cost of a Data Breach Report 2026"] },
  { metricType: "BENCHMARK", category: "Breach cost", title: "Average cost of AI-enabled malicious breaches", value: "USD 6M", indicators: ["Source: IBM Cost of a Data Breach Report 2026"] },
  { metricType: "BENCHMARK", category: "APAC breaches", title: "APAC breaches involving system intrusion", value: "80%", indicators: ["Source: Verizon DBIR APAC 2025"] },
  { metricType: "BENCHMARK", category: "APAC breaches", title: "APAC breaches involving malware", value: "83%", indicators: ["Source: Verizon DBIR APAC 2025"] },
];

// ---------------------------------------------------------------------------
// 5. Industry scenarios (p.25)
// ---------------------------------------------------------------------------

const scenarios = [
  {
    slug: "financial-institution",
    industry: "FINANCIAL_SERVICES",
    title: "Financial Institution",
    problem: "Phishing attacks, credential theft, unauthorized access & regulatory compliance pressure.",
    solution: "UEBA deployment, IAM anomaly monitoring, real-time containment & compliance reporting.",
    result: "Significant reduction in response time. Audit-ready evidence delivered monthly.",
    packageCode: "SOVEREIGN",
  },
  {
    slug: "manufacturing",
    industry: "MANUFACTURING",
    title: "Manufacturing",
    problem: "Unmonitored OT/IT environment at risk of ransomware and operational disruption.",
    solution: "NDR deployment, anomaly detection & early ransomware detection across OT and IT layers.",
    result: "Potential downtime risk reduced. Operational continuity maintained.",
    packageCode: "PRO",
  },
  {
    slug: "enterprise-group",
    industry: "ENTERPRISE_GROUP",
    title: "Enterprise Group",
    problem: "Multiple subsidiaries with no centralized security visibility or governance.",
    solution: "Multi-tenant SOC & cross-entity threat correlation with unified reporting.",
    result: "Centralized governance, reduced security cost, and board-ready reporting across entities.",
    packageCode: "SOVEREIGN",
  },
];

// ---------------------------------------------------------------------------

async function main() {
  console.log("Seeding Vyantric data...");

  await prisma.companyProfile.upsert({ where: { slug: company.slug }, update: company, create: company });

  for (const [i, v] of coreValues.entries()) {
    const data = { ...v, displayOrder: i };
    await prisma.coreValue.upsert({ where: { slug: v.slug }, update: data, create: data });
  }

  for (const [i, s] of services.entries()) {
    const data = { ...s, displayOrder: i };
    await prisma.service.upsert({ where: { slug: s.slug }, update: data, create: data });
  }

  for (const [i, m] of consumptionModels.entries()) {
    const data = { ...m, displayOrder: i };
    await prisma.consumptionModel.upsert({ where: { slug: m.slug }, update: data, create: data });
  }

  const packageIds: Record<string, string> = {};
  for (const [i, p] of packages.entries()) {
    const { serviceSlugs, ...fields } = p;
    const data = { ...fields, displayOrder: i };
    const pkg = await prisma.servicePackage.upsert({ where: { code: p.code }, update: data, create: data });
    packageIds[p.code] = pkg.id;

    for (const slug of serviceSlugs) {
      const svc = await prisma.service.findUniqueOrThrow({ where: { slug } });
      await prisma.packageService.upsert({
        where: { packageId_serviceId: { packageId: pkg.id, serviceId: svc.id } },
        update: {},
        create: { packageId: pkg.id, serviceId: svc.id },
      });
    }
  }

  for (const [i, a] of addons.entries()) {
    const data = { ...a, displayOrder: i };
    await prisma.serviceAddon.upsert({ where: { slug: a.slug }, update: data, create: data });
  }

  for (const [i, n] of catalogNotes.entries()) {
    const data = { ...n, displayOrder: i };
    await prisma.catalogNote.upsert({ where: { slug: n.slug }, update: data, create: data });
  }

  for (const [workflowType, steps] of [["CONTINUOUS_CYCLE", cycle], ["INCIDENT_WORKFLOW", incidentWorkflow]] as const) {
    for (const [i, [title, description]] of steps.entries()) {
      const stepNumber = i + 1;
      await prisma.operationStage.upsert({
        where: { workflowType_stepNumber: { workflowType, stepNumber } },
        update: { title, description },
        create: { workflowType, stepNumber, title, description },
      });
    }
  }

  for (const [roadmapType, phases] of [["ONBOARDING_90_DAY", onboarding], ["MATURITY_12_MONTH", maturity]] as const) {
    for (const p of phases) {
      await prisma.onboardingPhase.upsert({
        where: { roadmapType_phaseNumber: { roadmapType, phaseNumber: p.phaseNumber } },
        update: p,
        create: { roadmapType, ...p },
      });
    }
  }

  // Keyless tables: replace atomically.
  await prisma.$transaction([
    prisma.slaMetric.deleteMany(),
    prisma.slaMetric.createMany({ data: slaMetrics.map((m, i) => ({ ...m, displayOrder: i })) }),
    prisma.successMetric.deleteMany(),
    prisma.successMetric.createMany({ data: successMetrics.map((m, i) => ({ ...m, displayOrder: i })) }),
  ]);

  for (const [i, s] of scenarios.entries()) {
    const { packageCode, ...fields } = s;
    const data = { ...fields, displayOrder: i, recommendedPackageId: packageIds[packageCode] };
    await prisma.industryScenario.upsert({ where: { slug: s.slug }, update: data, create: data });
  }

  const counts = {
    coreValues: await prisma.coreValue.count(),
    services: await prisma.service.count(),
    packages: await prisma.servicePackage.count(),
    addons: await prisma.serviceAddon.count(),
    slaMetrics: await prisma.slaMetric.count(),
    scenarios: await prisma.industryScenario.count(),
  };
  console.log("Seed complete:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
