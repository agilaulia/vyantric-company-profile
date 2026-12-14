import { ok, route } from "@/server/lib/api-response";
import { getCatalog } from "@/server/services/catalog.service";

export const GET = route(async () => ok(await getCatalog(), "Service catalog retrieved"));
