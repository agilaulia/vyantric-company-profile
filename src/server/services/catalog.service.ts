import { prisma } from "../db/prisma";

export async function listServices(filter: { category?: string } = {}) {
  return prisma.service.findMany({
    where: filter.category ? { category: filter.category } : undefined,
    orderBy: { displayOrder: "asc" },
    select: { slug: true, category: true, name: true, summary: true },
  });
}

export async function listConsumptionModels() {
  return prisma.consumptionModel.findMany({
    orderBy: { displayOrder: "asc" },
    select: { slug: true, name: true, operatedBy: true, description: true },
  });
}

export async function listPackages(filter: { code?: string } = {}) {
  const rows = await prisma.servicePackage.findMany({
    where: filter.code ? { code: filter.code } : undefined,
    orderBy: { displayOrder: "asc" },
    select: {
      code: true,
      slug: true,
      name: true,
      targetAudience: true,
      maxEndpoints: true,
      logSourcesLimit: true,
      packetRetention: true,
      dedicatedInstance: true,
      features: true,
      services: { select: { service: { select: { slug: true, name: true } } } },
    },
  });

  return rows.map(({ services, ...pkg }) => ({
    ...pkg,
    includedServices: services.map((s) => s.service),
    sla: "All tiers include the same contractual SLA (see /api/v1/metrics).",
  }));
}

export async function listAddons() {
  const [addons, notes] = await Promise.all([
    prisma.serviceAddon.findMany({
      orderBy: { displayOrder: "asc" },
      select: { slug: true, name: true, billingBasis: true, appliesWhen: true },
    }),
    listCatalogNotes(),
  ]);
  return { addons, ...notes };
}

export async function listCatalogNotes() {
  const rows = await prisma.catalogNote.findMany({ orderBy: { displayOrder: "asc" } });
  const pick = (kind: string) => rows.filter((r) => r.kind === kind).map(({ slug, title, body }) => ({ slug, title, body }));
  return {
    includedInTierPrice: pick("INCLUDED"),
    billedSeparately: pick("BILLED_SEPARATELY"),
    notIncluded: pick("NOT_INCLUDED"),
    definitions: pick("DEFINITION"),
  };
}

export async function getCatalog() {
  const [services, consumptionModels, packages, addonData] = await Promise.all([
    listServices(),
    listConsumptionModels(),
    listPackages(),
    listAddons(),
  ]);
  return { services, consumptionModels, packages, ...addonData };
}
