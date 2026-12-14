import type { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";
import { notFound } from "../lib/errors";
import type { AssessmentInput } from "../validators/assessment.validator";
import { recommendPackage } from "./recommendation";

export function formatReferenceCode(year: number, sequence: number): string {
  return `VYN-CRA-${year}-${String(sequence).padStart(4, "0")}`;
}

export async function createAssessment(input: AssessmentInput) {
  const recommendation = recommendPackage(input);

  const pkg = await prisma.servicePackage.findUnique({ where: { code: recommendation.packageCode } });
  if (!pkg) {
    // Seed data missing — a deployment problem, not a client mistake.
    throw new Error(`Package ${recommendation.packageCode} not found. Did you run "npm run db:seed"?`);
  }

  const year = new Date().getFullYear();

  // Counter increment + insert in one transaction: no duplicate or skipped codes under concurrency.
  const created = await prisma.$transaction(async (tx) => {
    const counter = await tx.referenceCounter.upsert({
      where: { year },
      update: { value: { increment: 1 } },
      create: { year, value: 1 },
    });

    return tx.assessmentSubmission.create({
      data: {
        referenceCode: formatReferenceCode(year, counter.value),
        fullName: input.fullName,
        workEmail: input.workEmail,
        phone: input.phone,
        companyName: input.companyName,
        jobTitle: input.jobTitle,
        industry: input.industry,
        endpointRange: input.endpointRange,
        siteCount: input.siteCount,
        isRegulatedEntity: input.isRegulatedEntity,
        preferredModel: input.preferredModel,
        currentMaturity: input.currentMaturity,
        assessmentScopes: input.assessmentScopes,
        notes: input.notes,
        readinessTier: recommendation.readinessTier,
        recommendedPackageId: pkg.id,
        estimatedAddons: recommendation.addons as unknown as Prisma.InputJsonValue,
      },
    });
  });

  return {
    referenceCode: created.referenceCode,
    status: created.status,
    submittedAt: created.createdAt,
    readinessTier: recommendation.readinessTier,
    recommendation: {
      package: { code: pkg.code, name: pkg.name, targetAudience: pkg.targetAudience },
      reasons: recommendation.reasons,
      estimatedAddons: recommendation.addons,
      disclaimer: recommendation.disclaimer,
    },
    nextStep: "A Vyantric specialist will contact you to schedule the 2-week Cyber Resilience Assessment discovery.",
  };
}

const fullSelect = {
  referenceCode: true,
  fullName: true,
  workEmail: true,
  phone: true,
  companyName: true,
  jobTitle: true,
  industry: true,
  endpointRange: true,
  siteCount: true,
  isRegulatedEntity: true,
  preferredModel: true,
  currentMaturity: true,
  assessmentScopes: true,
  notes: true,
  readinessTier: true,
  estimatedAddons: true,
  status: true,
  createdAt: true,
  recommendedPackage: { select: { code: true, name: true } },
} satisfies Prisma.AssessmentSubmissionSelect;

export async function listAssessments(q: { page: number; limit: number; industry?: string; status?: string }) {
  const where: Prisma.AssessmentSubmissionWhereInput = {
    ...(q.industry ? { industry: q.industry } : {}),
    ...(q.status ? { status: q.status } : {}),
  };

  const [total, items] = await Promise.all([
    prisma.assessmentSubmission.count({ where }),
    prisma.assessmentSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.limit,
      take: q.limit,
      select: fullSelect,
    }),
  ]);

  return {
    items,
    pagination: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
  };
}

/**
 * Public callers only get a status summary (no personal data) because
 * reference codes are sequential and therefore guessable.
 */
export async function getAssessmentByReference(referenceCode: string, opts: { full: boolean }) {
  const row = await prisma.assessmentSubmission.findUnique({
    where: { referenceCode },
    select: fullSelect,
  });
  if (!row) throw notFound(`No assessment found for reference ${referenceCode}`);

  if (opts.full) return row;
  return {
    referenceCode: row.referenceCode,
    status: row.status,
    submittedAt: row.createdAt,
    recommendedPackage: row.recommendedPackage,
  };
}
