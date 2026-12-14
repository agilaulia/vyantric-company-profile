/** Hand-written OpenAPI 3.0.3 description of the public API. Also drives the /api-docs page. */

type Param = { name: string; in: "query" | "path" | "header"; required?: boolean; description: string; schema: { type: string; enum?: string[]; default?: number } };
export type Endpoint = {
  method: "GET" | "POST";
  path: string;
  summary: string;
  auth?: "x-api-key" | "optional x-api-key";
  params?: Param[];
  responses: Record<string, string>;
};

const industries = ["FINANCIAL_SERVICES", "MANUFACTURING", "LOGISTICS", "HEALTHCARE", "SMART_CITIES_PUBLIC_SECTOR", "ENTERPRISE_GROUP", "OTHER"];

export const endpoints: Endpoint[] = [
  { method: "GET", path: "/api/v1/health", summary: "API status and PostgreSQL connectivity check.", responses: { "200": "Healthy", "503": "Database unreachable" } },
  { method: "GET", path: "/api/v1/company", summary: "Company profile, pillars, differentiators, compliance frameworks, Internal SOC vs Vyantric, industries served.", responses: { "200": "OK" } },
  { method: "GET", path: "/api/v1/catalog", summary: "Full catalog: services, consumption models, packages, add-ons, inclusions and exclusions.", responses: { "200": "OK" } },
  {
    method: "GET",
    path: "/api/v1/services",
    summary: "Operated services.",
    params: [{ name: "category", in: "query", description: "Service category", schema: { type: "string", enum: ["OPERATED"] } }],
    responses: { "200": "OK", "400": "Invalid query" },
  },
  {
    method: "GET",
    path: "/api/v1/packages",
    summary: "Service tiers (ESSENTIAL, PRO, SOVEREIGN) with included services.",
    params: [{ name: "code", in: "query", description: "Tier code (case-insensitive)", schema: { type: "string", enum: ["ESSENTIAL", "PRO", "SOVEREIGN"] } }],
    responses: { "200": "OK", "400": "Invalid query" },
  },
  { method: "GET", path: "/api/v1/addons", summary: "Add-ons, what is included/billed separately/not included, and the definition of a site.", responses: { "200": "OK" } },
  {
    method: "GET",
    path: "/api/v1/operations",
    summary: "Security operations cycle, incident workflow, 90-day onboarding and 12-month maturity roadmap.",
    params: [
      { name: "workflow", in: "query", description: "Return only this workflow", schema: { type: "string", enum: ["CONTINUOUS_CYCLE", "INCIDENT_WORKFLOW"] } },
      { name: "roadmap", in: "query", description: "Return only this roadmap", schema: { type: "string", enum: ["ONBOARDING_90_DAY", "MATURITY_12_MONTH"] } },
    ],
    responses: { "200": "OK", "400": "Invalid query" },
  },
  {
    method: "GET",
    path: "/api/v1/metrics",
    summary: "Contractual SLA table, success metrics, evidence deliverables and risk benchmarks.",
    params: [{ name: "severity", in: "query", description: "Collapse the SLA table to a single severity", schema: { type: "string", enum: ["low", "medium", "high"] } }],
    responses: { "200": "OK", "400": "Invalid query" },
  },
  {
    method: "GET",
    path: "/api/v1/scenarios",
    summary: "Industry scenarios (problem / solution / result).",
    params: [
      { name: "industry", in: "query", description: "Industry filter", schema: { type: "string", enum: industries } },
      { name: "search", in: "query", description: "Case-insensitive text search (max 100 chars)", schema: { type: "string" } },
    ],
    responses: { "200": "OK", "400": "Invalid query" },
  },
  {
    method: "POST",
    path: "/api/v1/assessments",
    summary: "Submit a Cyber Resilience Assessment request. Validated, stored in PostgreSQL, returns a reference code and an indicative package recommendation. Rate limited per IP.",
    responses: { "201": "Created", "400": "Validation failed", "413": "Body too large", "415": "Not JSON", "429": "Rate limited" },
  },
  {
    method: "GET",
    path: "/api/v1/assessments",
    summary: "List stored submissions (admin).",
    auth: "x-api-key",
    params: [
      { name: "page", in: "query", description: "Page number", schema: { type: "number", default: 1 } },
      { name: "limit", in: "query", description: "Page size (1-100)", schema: { type: "number", default: 10 } },
      { name: "industry", in: "query", description: "Industry filter", schema: { type: "string", enum: industries } },
      { name: "status", in: "query", description: "Status filter", schema: { type: "string", enum: ["RECEIVED", "IN_REVIEW", "SCHEDULED", "CLOSED"] } },
    ],
    responses: { "200": "OK", "401": "Missing/invalid API key" },
  },
  {
    method: "GET",
    path: "/api/v1/assessments/{referenceCode}",
    summary: "Look up a submission. Without a key only a status summary is returned (no personal data); with a valid key the full record.",
    auth: "optional x-api-key",
    params: [{ name: "referenceCode", in: "path", required: true, description: "e.g. VYN-CRA-2026-0001", schema: { type: "string" } }],
    responses: { "200": "OK", "400": "Malformed code", "404": "Not found" },
  },
  { method: "GET", path: "/api/v1/openapi", summary: "This specification as OpenAPI 3.0.3 JSON.", responses: { "200": "OK" } },
];

export function buildOpenApiDocument() {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const e of endpoints) {
    paths[e.path] ??= {};
    paths[e.path][e.method.toLowerCase()] = {
      summary: e.summary,
      ...(e.params ? { parameters: e.params.map((p) => ({ ...p, required: p.required ?? false })) } : {}),
      ...(e.auth === "x-api-key" ? { security: [{ ApiKeyAuth: [] }] } : {}),
      ...(e.method === "POST" ? { requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AssessmentInput" } } } } } : {}),
      responses: Object.fromEntries(Object.entries(e.responses).map(([code, description]) => [code, { description }])),
    };
  }

  return {
    openapi: "3.0.3",
    info: {
      title: "Vyantric Company Profile API",
      version: "1.0.0",
      description:
        'All responses use the envelope { success, message, data, meta } (errors: { success:false, message, error:{ code, details[] }, meta }).',
    },
    servers: [{ url: "/" }],
    paths,
    components: {
      securitySchemes: { ApiKeyAuth: { type: "apiKey", in: "header", name: "x-api-key" } },
      schemas: {
        AssessmentInput: {
          type: "object",
          additionalProperties: false,
          required: ["fullName", "workEmail", "companyName", "industry", "endpointRange", "siteCount", "isRegulatedEntity", "preferredModel", "currentMaturity", "assessmentScopes", "consentToContact"],
          properties: {
            fullName: { type: "string", minLength: 2, maxLength: 100 },
            workEmail: { type: "string", format: "email" },
            phone: { type: "string", example: "+62 812 3456 7890" },
            companyName: { type: "string", minLength: 2, maxLength: 150 },
            jobTitle: { type: "string", maxLength: 100 },
            industry: { type: "string", enum: industries },
            endpointRange: { type: "string", enum: ["UP_TO_200", "BETWEEN_201_500", "OVER_500"] },
            siteCount: { type: "integer", minimum: 1, maximum: 500 },
            isRegulatedEntity: { type: "boolean" },
            preferredModel: { type: "string", enum: ["MANAGED_SOC", "HYBRID_SOC", "PRIVATE_DEDICATED", "CO_MANAGED_SOC", "MULTI_SITE_COMMAND", "NOT_SURE"] },
            currentMaturity: { type: "string", enum: ["NO_SECURITY_FUNCTION", "LIMITED_IT_TEAM", "INTERNAL_TEAM_NEEDS_247"] },
            assessmentScopes: { type: "array", minItems: 1, items: { type: "string", enum: ["DISCOVERY_CRITICAL_ASSET", "TOOL_LOG_MAPPING", "ATTACK_SURFACE_IDENTITY", "IR_COMPLIANCE_GAP"] } },
            notes: { type: "string", maxLength: 1000 },
            consentToContact: { type: "boolean", enum: [true] },
          },
        },
      },
    },
  };
}
