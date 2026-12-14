import { ok, route } from "@/server/lib/api-response";
import { listAddons } from "@/server/services/catalog.service";

export const GET = route(async () => ok(await listAddons(), "Add-ons retrieved"));
