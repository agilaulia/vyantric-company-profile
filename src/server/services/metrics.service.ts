import { prisma } from "../db/prisma";

type Severity = "low" | "medium" | "high";

export async function getMetrics(filter: { severity?: Severity } = {}) {
  const [sla, success] = await Promise.all([
    prisma.slaMetric.findMany({ orderBy: { displayOrder: "asc" } }),
    prisma.successMetric.findMany({ orderBy: { displayOrder: "asc" } }),
  ]);

  const slaRows = sla.map((m) => {
    if (filter.severity) {
      const specific = { low: m.lowTarget, medium: m.mediumTarget, high: m.highTarget }[filter.severity];
      return { serviceArea: m.serviceArea, measurement: m.measurement, severity: filter.severity, target: specific ?? m.unifiedTarget };
    }
    return {
      serviceArea: m.serviceArea,
      measurement: m.measurement,
      low: m.lowTarget,
      medium: m.mediumTarget,
      high: m.highTarget,
      unified: m.unifiedTarget,
    };
  });

  const ofType = (type: string) =>
    success
      .filter((s) => s.metricType === type)
      .map(({ category, title, value, indicators }) => ({ category, title, ...(value ? { value } : {}), indicators }));

  return {
    sla: {
      note: "Service levels are contractual and measured per engagement. SLA credits apply when commitments are breached. The same SLA applies on ESSENTIAL, PRO and SOVEREIGN.",
      rows: slaRows,
    },
    successMetrics: ofType("OUTCOME_GROUP"),
    evidenceDeliverables: ofType("EVIDENCE"),
    riskBenchmarks: {
      note: "Reference benchmarks — verify against published reports before each client presentation. IBM figures are 2026; Verizon DBIR figures are 2025.",
      items: ofType("BENCHMARK"),
    },
  };
}
