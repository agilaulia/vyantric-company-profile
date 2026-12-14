import { ok, route } from "@/server/lib/api-response";
import { listPackages } from "@/server/services/catalog.service";
import { packagesQuerySchema, searchParamsToObject } from "@/server/validators/query.validator";

export const GET = route(async (req) => {
  const query = packagesQuerySchema.parse(searchParamsToObject(req.nextUrl.searchParams));
  const data = await listPackages(query);
  return ok(data, "Service packages retrieved", 200, { count: data.length });
});
