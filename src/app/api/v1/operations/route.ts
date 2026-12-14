import { ok, route } from "@/server/lib/api-response";
import { getOperations } from "@/server/services/operations.service";
import { operationsQuerySchema, searchParamsToObject } from "@/server/validators/query.validator";

export const GET = route(async (req) => {
  const query = operationsQuerySchema.parse(searchParamsToObject(req.nextUrl.searchParams));
  return ok(await getOperations(query), "Security operations cycle and onboarding retrieved");
});
