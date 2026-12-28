import { NextResponse } from "next/server";
import { apiRoute } from "@/lib/api";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

async function databaseIsUp(): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Database check timed out")), 5_000);
  });
  try {
    await Promise.race([db.$queryRaw`SELECT 1`, timeout]);
    return true;
  } finally {
    clearTimeout(timer);
  }
}

export const GET = apiRoute(async (_request, { log }) => {
  const up = await databaseIsUp().catch((error: Error) => {
    log.error({ errorName: error.name }, "database check failed");
    return false;
  });
  if (up) log.info("database check passed");
  return NextResponse.json(
    {
      status: up ? "healthy" : "unhealthy",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { database: up ? "up" : "down" },
    },
    { status: up ? 200 : 503 },
  );
});
