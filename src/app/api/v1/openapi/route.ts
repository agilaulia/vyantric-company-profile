import { NextResponse } from "next/server";
import { buildOpenApiDocument } from "@/server/lib/openapi";

export function GET() {
  return NextResponse.json(buildOpenApiDocument());
}
