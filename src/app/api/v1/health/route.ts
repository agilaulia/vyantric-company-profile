import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { route } from "@/server/lib/api-response";

export const GET = route(async () => {
  const started = performance.now();
  let database: "up" | "down" = "up";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    console.error("[health] database check failed:", err);
    database = "down";
  }
  const latencyMs = Math.round(performance.now() - started);
  const healthy = database === "up";

  return NextResponse.json(
    {
      success: healthy,
      message: healthy ? "Service is healthy" : "Service is degraded",
      data: { status: healthy ? "ok" : "degraded", database, databaseLatencyMs: latencyMs, uptimeSeconds: Math.round(process.uptime()) },
      meta: { timestamp: new Date().toISOString() },
    },
    { status: healthy ? 200 : 503 },
  );
});
