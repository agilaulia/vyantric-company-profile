import { z } from "zod";
import { ASSESSMENT_STATUSES, INDUSTRIES } from "./assessment.validator";

const optionalEnum = <T extends readonly [string, ...string[]]>(values: T, label: string) =>
  z.enum(values, { error: `${label} must be one of: ${values.join(", ")}` }).optional();

export const servicesQuerySchema = z.object({
  category: optionalEnum(["OPERATED"] as const, "category"),
});

export const packagesQuerySchema = z.object({
  code: z
    .string()
    .transform((v) => v.toUpperCase())
    .pipe(z.enum(["ESSENTIAL", "PRO", "SOVEREIGN"], { error: "code must be one of: ESSENTIAL, PRO, SOVEREIGN" }))
    .optional(),
});

export const operationsQuerySchema = z.object({
  workflow: optionalEnum(["CONTINUOUS_CYCLE", "INCIDENT_WORKFLOW"] as const, "workflow"),
  roadmap: optionalEnum(["ONBOARDING_90_DAY", "MATURITY_12_MONTH"] as const, "roadmap"),
});

export const metricsQuerySchema = z.object({
  severity: z
    .string()
    .transform((v) => v.toLowerCase())
    .pipe(z.enum(["low", "medium", "high"], { error: "severity must be one of: low, medium, high" }))
    .optional(),
});

export const scenariosQuerySchema = z.object({
  industry: z
    .string()
    .transform((v) => v.toUpperCase().replace(/[\s-]+/g, "_"))
    .pipe(z.enum(INDUSTRIES, { error: `industry must be one of: ${INDUSTRIES.join(", ")}` }))
    .optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export const assessmentListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  industry: optionalEnum(INDUSTRIES, "industry"),
  status: optionalEnum(ASSESSMENT_STATUSES, "status"),
});

export const referenceCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^VYN-CRA-\d{4}-\d{4,}$/, "Reference code must look like VYN-CRA-2026-0001");

/** Turn URLSearchParams into a plain object (first value wins, empty values ignored). */
export function searchParamsToObject(params: URLSearchParams): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of params) {
    if (value !== "" && !(key in out)) out[key] = value;
  }
  return out;
}
