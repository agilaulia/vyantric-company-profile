import { ok, route } from "@/server/lib/api-response";
import { getCompany } from "@/server/services/company.service";

export const GET = route(async () => ok(await getCompany(), "Company profile retrieved"));
