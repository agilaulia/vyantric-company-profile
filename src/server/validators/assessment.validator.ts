import { z } from "zod";

export const INDUSTRIES = [
  "FINANCIAL_SERVICES",
  "MANUFACTURING",
  "LOGISTICS",
  "HEALTHCARE",
  "SMART_CITIES_PUBLIC_SECTOR",
  "ENTERPRISE_GROUP",
  "OTHER",
] as const;

export const ENDPOINT_RANGES = ["UP_TO_200", "BETWEEN_201_500", "OVER_500"] as const;

export const PREFERRED_MODELS = [
  "MANAGED_SOC",
  "HYBRID_SOC",
  "PRIVATE_DEDICATED",
  "CO_MANAGED_SOC",
  "MULTI_SITE_COMMAND",
  "NOT_SURE",
] as const;

export const MATURITY_LEVELS = ["NO_SECURITY_FUNCTION", "LIMITED_IT_TEAM", "INTERNAL_TEAM_NEEDS_247"] as const;

// The four review areas of the 2-week Cyber Resilience Assessment (PDF p.26).
export const ASSESSMENT_SCOPES = [
  "DISCOVERY_CRITICAL_ASSET",
  "TOOL_LOG_MAPPING",
  "ATTACK_SURFACE_IDENTITY",
  "IR_COMPLIANCE_GAP",
] as const;

export const ASSESSMENT_STATUSES = ["RECEIVED", "IN_REVIEW", "SCHEDULED", "CLOSED"] as const;

/** Trim, drop control characters and HTML tags, collapse whitespace. */
export function cleanText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required` })
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(min, `${label} must be at least ${min} characters`)
        .max(max, `${label} must be at most ${max} characters`),
    );

const optionalText = (label: string, max: number) =>
  z
    .string()
    .transform(cleanText)
    .pipe(z.string().max(max, `${label} must be at most ${max} characters`))
    .transform((v) => (v === "" ? undefined : v))
    .optional();

export const assessmentInputSchema = z
  .object({
    fullName: text("Full name", 2, 100),
    workEmail: z
      .string({ error: "Work email is required" })
      .trim()
      .toLowerCase()
      .pipe(z.email("Must be a valid email address").max(254, "Email is too long")),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9][0-9\s().-]{6,19}$/, "Phone must be 7-20 digits (optional leading +)")
      .optional(),
    companyName: text("Company name", 2, 150),
    jobTitle: optionalText("Job title", 100),
    industry: z.enum(INDUSTRIES, { error: `Industry must be one of: ${INDUSTRIES.join(", ")}` }),
    endpointRange: z.enum(ENDPOINT_RANGES, { error: `Endpoint range must be one of: ${ENDPOINT_RANGES.join(", ")}` }),
    siteCount: z
      .number({ error: "Site count must be a number" })
      .int("Site count must be a whole number")
      .min(1, "Site count must be at least 1")
      .max(500, "Site count must be at most 500"),
    isRegulatedEntity: z.boolean({ error: "isRegulatedEntity must be true or false" }),
    preferredModel: z.enum(PREFERRED_MODELS, { error: `Preferred model must be one of: ${PREFERRED_MODELS.join(", ")}` }),
    currentMaturity: z.enum(MATURITY_LEVELS, { error: `Current maturity must be one of: ${MATURITY_LEVELS.join(", ")}` }),
    assessmentScopes: z
      .array(z.enum(ASSESSMENT_SCOPES, { error: `Each scope must be one of: ${ASSESSMENT_SCOPES.join(", ")}` }))
      .min(1, "Select at least one assessment scope")
      .max(ASSESSMENT_SCOPES.length)
      .transform((scopes) => [...new Set(scopes)]),
    notes: optionalText("Notes", 1000),
    consentToContact: z.literal(true, { error: "You must consent to be contacted about this assessment" }),
  })
  .strict();

export type AssessmentInput = z.infer<typeof assessmentInputSchema>;
