import { ok, route } from "@/server/lib/api-response";
import { listServices } from "@/server/services/catalog.service";
import { searchParamsToObject, servicesQuerySchema } from "@/server/validators/query.validator";

export const GET = route(async (req) => {
  const query = servicesQuerySchema.parse(searchParamsToObject(req.nextUrl.searchParams));
  const data = await listServices(query);
  return ok(data, "Services retrieved", 200, { count: data.length });
});
