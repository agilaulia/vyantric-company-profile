import { describe, expect, it } from "vitest";
import { assessmentInputSchema, cleanText } from "@/server/validators/assessment.validator";

const valid = {
  fullName: "Budi Santoso",
  workEmail: "Budi.Santoso@BankNusantara.co.id",
  phone: "+62 812 3456 7890",
  companyName: "PT Bank Nusantara Digital",
  jobTitle: "Head of IT Security",
  industry: "FINANCIAL_SERVICES",
  endpointRange: "BETWEEN_201_500",
  siteCount: 2,
  isRegulatedEntity: false,
  preferredModel: "MANAGED_SOC",
  currentMaturity: "LIMITED_IT_TEAM",
  assessmentScopes: ["DISCOVERY_CRITICAL_ASSET", "TOOL_LOG_MAPPING"],
  notes: "Preparing ISO 27001 evidence.",
  consentToContact: true,
};

const issuesFor = (body: unknown) => {
  const r = assessmentInputSchema.safeParse(body);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("assessmentInputSchema", () => {
  it("accepts a valid payload and normalises the email", () => {
    const r = assessmentInputSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.workEmail).toBe("budi.santoso@banknusantara.co.id");
  });

  it("accepts a payload without optional fields", () => {
    const minimal: Partial<typeof valid> = { ...valid };
    delete minimal.phone;
    delete minimal.jobTitle;
    delete minimal.notes;
    expect(assessmentInputSchema.safeParse(minimal).success).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(issuesFor({ ...valid, workEmail: "not-an-email" })).toContain("workEmail");
  });

  it("rejects missing required fields", () => {
    const issues = issuesFor({});
    for (const f of ["fullName", "workEmail", "companyName", "industry", "siteCount", "consentToContact"]) {
      expect(issues).toContain(f);
    }
  });

  it("rejects values outside the allowed enums", () => {
    expect(issuesFor({ ...valid, industry: "GAMING" })).toContain("industry");
    expect(issuesFor({ ...valid, endpointRange: "LOTS" })).toContain("endpointRange");
    expect(issuesFor({ ...valid, assessmentScopes: ["NOPE"] })).toContain("assessmentScopes.0");
  });

  it("rejects out-of-range or non-integer site counts", () => {
    expect(issuesFor({ ...valid, siteCount: 0 })).toContain("siteCount");
    expect(issuesFor({ ...valid, siteCount: 1.5 })).toContain("siteCount");
    expect(issuesFor({ ...valid, siteCount: "3" })).toContain("siteCount");
  });

  it("requires at least one scope and de-duplicates scopes", () => {
    expect(issuesFor({ ...valid, assessmentScopes: [] })).toContain("assessmentScopes");
    const r = assessmentInputSchema.parse({ ...valid, assessmentScopes: ["TOOL_LOG_MAPPING", "TOOL_LOG_MAPPING"] });
    expect(r.assessmentScopes).toEqual(["TOOL_LOG_MAPPING"]);
  });

  it("requires explicit consent", () => {
    expect(issuesFor({ ...valid, consentToContact: false })).toContain("consentToContact");
  });

  it("rejects unknown properties (mass-assignment guard)", () => {
    expect(assessmentInputSchema.safeParse({ ...valid, status: "CLOSED" }).success).toBe(false);
  });

  it("rejects malformed phone numbers", () => {
    expect(issuesFor({ ...valid, phone: "call me maybe" })).toContain("phone");
  });

  it("strips HTML tags from free text", () => {
    const r = assessmentInputSchema.parse({ ...valid, fullName: "Budi <script>alert(1)</script>Santoso", notes: "<b>hi</b>" });
    expect(r.fullName).toBe("Budi alert(1)Santoso");
    expect(r.notes).toBe("hi");
  });

  it("enforces length limits", () => {
    expect(issuesFor({ ...valid, notes: "x".repeat(1001) })).toContain("notes");
    expect(issuesFor({ ...valid, fullName: "A" })).toContain("fullName");
  });
});

describe("cleanText", () => {
  it("removes control characters and collapses whitespace", () => {
    expect(cleanText("  a\u0000b   c\t\td  ")).toBe("ab c d");
  });
});
