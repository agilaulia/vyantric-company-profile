import { ok, route } from "@/server/lib/api-response";
import { requireApiKey } from "@/server/lib/auth";
import { AppError, tooManyRequests, validationError } from "@/server/lib/errors";
import { getAssessmentLimiter, getClientIp } from "@/server/lib/rate-limit";
import { createAssessment, listAssessments } from "@/server/services/assessment.service";
import { assessmentInputSchema } from "@/server/validators/assessment.validator";
import { assessmentListQuerySchema, searchParamsToObject } from "@/server/validators/query.validator";

const MAX_BODY_BYTES = 10_000;

export const POST = route(async (req) => {
  const limit = getAssessmentLimiter().check(getClientIp(req.headers));
  if (!limit.allowed) throw tooManyRequests(limit.retryAfterSeconds);

  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/json");
  }

  const raw = await req.text();
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
    throw new AppError(413, "PAYLOAD_TOO_LARGE", `Request body must be at most ${MAX_BODY_BYTES} bytes`);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    throw validationError([{ message: "Request body is not valid JSON" }], "Malformed JSON");
  }

  const input = assessmentInputSchema.parse(body);
  const result = await createAssessment(input);
  return ok(result, "Cyber Resilience Assessment request received", 201);
});

export const GET = route(async (req) => {
  requireApiKey(req.headers);
  const query = assessmentListQuerySchema.parse(searchParamsToObject(req.nextUrl.searchParams));
  const { items, pagination } = await listAssessments(query);
  return ok(items, "Assessment submissions retrieved", 200, { pagination });
});
