import type { AssessmentInput } from "../validators/assessment.validator";

export type PackageCode = "ESSENTIAL" | "PRO" | "SOVEREIGN";
export type ReadinessTier = "FOUNDATIONAL" | "DEVELOPING" | "ESTABLISHED";

export type EstimatedAddon = {
  slug: string;
  name: string;
  quantity: number;
  billingBasis: string;
  reason: string;
};

export type Recommendation = {
  packageCode: PackageCode;
  readinessTier: ReadinessTier;
  reasons: string[];
  addons: EstimatedAddon[];
  disclaimer: string;
};

type RecommendationInput = Pick<
  AssessmentInput,
  "industry" | "endpointRange" | "siteCount" | "isRegulatedEntity" | "preferredModel" | "currentMaturity"
>;

const READINESS: Record<RecommendationInput["currentMaturity"], ReadinessTier> = {
  NO_SECURITY_FUNCTION: "FOUNDATIONAL",
  LIMITED_IT_TEAM: "DEVELOPING",
  INTERNAL_TEAM_NEEDS_247: "ESTABLISHED",
};

export const RECOMMENDATION_DISCLAIMER =
  "Indicative recommendation only. Final scope, pricing and deployment model are agreed per engagement after the 2-week discovery.";

/**
 * Deterministic package recommendation based on the tiers in the Vyantric
 * profile (PDF p.11): ESSENTIAL ≤200 endpoints with no internal security
 * function, PRO ≤500 endpoints, SOVEREIGN for regulated / critical / 500+ / dedicated.
 * Pure function — no I/O — so it is trivial to unit test.
 */
export function recommendPackage(input: RecommendationInput): Recommendation {
  const reasons: string[] = [];
  let packageCode: PackageCode;

  const sovereignReasons: string[] = [];
  if (input.isRegulatedEntity) sovereignReasons.push("Regulated / supervised entity (OJK, government, SOE or critical infrastructure profile).");
  if (input.endpointRange === "OVER_500") sovereignReasons.push("More than 500 endpoints exceeds the PRO tier limit.");
  if (input.preferredModel === "PRIVATE_DEDICATED") sovereignReasons.push("Dedicated platform instance requested; only SOVEREIGN provides a non-shared instance.");
  if (input.industry === "SMART_CITIES_PUBLIC_SECTOR") sovereignReasons.push("Public sector / smart city environments typically require a dedicated, sovereign-ready deployment.");

  const proReasons: string[] = [];
  if (input.endpointRange === "BETWEEN_201_500") proReasons.push("201–500 endpoints exceeds the ESSENTIAL limit of 200.");
  if (input.currentMaturity === "INTERNAL_TEAM_NEEDS_247") proReasons.push("An existing internal team needing 24/7 coverage benefits from PRO platform access and threat hunting.");
  if (input.preferredModel === "CO_MANAGED_SOC") proReasons.push("Co-managed SOC fits PRO, where your analysts get platform access.");

  if (sovereignReasons.length > 0) {
    packageCode = "SOVEREIGN";
    reasons.push(...sovereignReasons);
  } else if (proReasons.length > 0) {
    packageCode = "PRO";
    reasons.push(...proReasons);
  } else {
    packageCode = "ESSENTIAL";
    reasons.push("Up to 200 endpoints with no dedicated internal security function matches SOC Essential.");
  }

  const addons: EstimatedAddon[] = [];
  if (input.siteCount > 1) {
    addons.push({
      slug: "additional-site",
      name: "Additional Site",
      quantity: input.siteCount - 1,
      billingBasis: "+22% of tier price, per site.",
      reason: `${input.siteCount} sites declared; the first site is in the tier price, each further site is an add-on.`,
    });
  }

  return {
    packageCode,
    readinessTier: READINESS[input.currentMaturity],
    reasons,
    addons,
    disclaimer: RECOMMENDATION_DISCLAIMER,
  };
}
