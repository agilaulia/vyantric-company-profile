import { prisma } from "../db/prisma";

export async function listScenarios(filter: { industry?: string; search?: string } = {}) {
  const rows = await prisma.industryScenario.findMany({
    where: {
      ...(filter.industry ? { industry: filter.industry } : {}),
      ...(filter.search
        ? {
            OR: [
              { title: { contains: filter.search, mode: "insensitive" } },
              { problem: { contains: filter.search, mode: "insensitive" } },
              { solution: { contains: filter.search, mode: "insensitive" } },
              { result: { contains: filter.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { displayOrder: "asc" },
    include: { recommendedPackage: { select: { code: true, name: true } } },
  });

  return rows.map(({ slug, industry, title, problem, solution, result, recommendedPackage }) => ({
    slug,
    industry,
    title,
    problem,
    solution,
    result,
    indicativePackage: recommendedPackage,
  }));
}
