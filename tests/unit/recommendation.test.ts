import { describe, expect, it } from "vitest";
import { recommendPackage } from "@/server/services/recommendation";
import { formatReferenceCode } from "@/server/services/assessment.service";

const base = {
  industry: "MANUFACTURING",
  endpointRange: "UP_TO_200",
  siteCount: 1,
  isRegulatedEntity: false,
  preferredModel: "MANAGED_SOC",
  currentMaturity: "NO_SECURITY_FUNCTION",
} as const;

describe("recommendPackage", () => {
  it("recommends ESSENTIAL for a small org with no security function", () => {
    const r = recommendPackage(base);
    expect(r.packageCode).toBe("ESSENTIAL");
    expect(r.readinessTier).toBe("FOUNDATIONAL");
    expect(r.addons).toHaveLength(0);
  });

  it("recommends PRO for 201-500 endpoints", () => {
    expect(recommendPackage({ ...base, endpointRange: "BETWEEN_201_500" }).packageCode).toBe("PRO");
  });

  it("recommends PRO for co-managed SOC or an internal team needing 24/7", () => {
    expect(recommendPackage({ ...base, preferredModel: "CO_MANAGED_SOC" }).packageCode).toBe("PRO");
    const r = recommendPackage({ ...base, currentMaturity: "INTERNAL_TEAM_NEEDS_247" });
    expect(r.packageCode).toBe("PRO");
    expect(r.readinessTier).toBe("ESTABLISHED");
  });

  it.each([
    ["regulated entity", { isRegulatedEntity: true }],
    ["over 500 endpoints", { endpointRange: "OVER_500" }],
    ["dedicated instance", { preferredModel: "PRIVATE_DEDICATED" }],
    ["public sector", { industry: "SMART_CITIES_PUBLIC_SECTOR" }],
  ] as const)("recommends SOVEREIGN for %s", (_label, override) => {
    const r = recommendPackage({ ...base, ...override });
    expect(r.packageCode).toBe("SOVEREIGN");
    expect(r.reasons.length).toBeGreaterThan(0);
  });

  it("SOVEREIGN wins over PRO triggers", () => {
    const r = recommendPackage({ ...base, isRegulatedEntity: true, endpointRange: "BETWEEN_201_500" });
    expect(r.packageCode).toBe("SOVEREIGN");
  });

  it("adds one Additional Site per site beyond the first", () => {
    const r = recommendPackage({ ...base, siteCount: 4 });
    expect(r.addons).toEqual([expect.objectContaining({ slug: "additional-site", quantity: 3 })]);
  });

  it("always carries the indicative-only disclaimer", () => {
    expect(recommendPackage(base).disclaimer).toMatch(/indicative/i);
  });
});

describe("formatReferenceCode", () => {
  it("zero-pads the sequence to four digits", () => {
    expect(formatReferenceCode(2026, 1)).toBe("VYN-CRA-2026-0001");
    expect(formatReferenceCode(2026, 123)).toBe("VYN-CRA-2026-0123");
  });

  it("does not truncate sequences beyond four digits", () => {
    expect(formatReferenceCode(2026, 12345)).toBe("VYN-CRA-2026-12345");
  });
});
