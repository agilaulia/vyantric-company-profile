import { prisma } from "../db/prisma";

export async function getCompany() {
  const [profile, values] = await Promise.all([
    prisma.companyProfile.findUnique({ where: { slug: "vyantric" } }),
    prisma.coreValue.findMany({ orderBy: [{ category: "asc" }, { displayOrder: "asc" }] }),
  ]);

  const by = (category: string) =>
    values.filter((v) => v.category === category).map(({ slug, title, description }) => ({ slug, title, description }));

  const comparison = by("COMPARISON").map((c) => {
    const [internalSoc, vyantric] = c.description.split(" | ").map((s) => s.replace(/^(Internal SOC|Vyantric): /, ""));
    return { aspect: c.title, internalSoc, vyantric };
  });

  return {
    profile,
    pillars: by("PILLAR"),
    differentiators: by("DIFFERENTIATOR"),
    complianceFrameworks: by("FRAMEWORK"),
    internalSocVsVyantric: comparison,
    industriesServed: by("INDUSTRY"),
  };
}
