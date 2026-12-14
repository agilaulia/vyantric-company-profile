import { ok, route } from "@/server/lib/api-response";
import { getMetrics } from "@/server/services/metrics.service";
import { metricsQuerySchema, searchParamsToObject } from "@/server/validators/query.validator";

export const GET = route(async (req) => {
  const query = metricsQuerySchema.parse(searchParamsToObject(req.nextUrl.searchParams));
  return ok(await getMetrics(query), "Metrics and SLA retrieved");
});
