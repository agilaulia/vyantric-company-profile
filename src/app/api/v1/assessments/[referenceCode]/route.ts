import { ok, route } from "@/server/lib/api-response";
import { hasValidApiKey } from "@/server/lib/auth";
import { getAssessmentByReference } from "@/server/services/assessment.service";
import { referenceCodeSchema } from "@/server/validators/query.validator";

type Ctx = { params: Promise<{ referenceCode: string }> };

export const GET = route<Ctx>(async (req, { params }) => {
  const { referenceCode } = await params;
  const code = referenceCodeSchema.parse(referenceCode);
  const data = await getAssessmentByReference(code, { full: hasValidApiKey(req.headers) });
  return ok(data, "Assessment retrieved");
});
