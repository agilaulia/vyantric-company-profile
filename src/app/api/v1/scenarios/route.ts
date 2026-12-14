import { ok, route } from "@/server/lib/api-response";
import { listScenarios } from "@/server/services/scenarios.service";
import { scenariosQuerySchema, searchParamsToObject } from "@/server/validators/query.validator";

export const GET = route(async (req) => {
  const query = scenariosQuerySchema.parse(searchParamsToObject(req.nextUrl.searchParams));
  const data = await listScenarios(query);
  return ok(data, "Industry scenarios retrieved", 200, { count: data.length });
});
