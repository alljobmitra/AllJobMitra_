import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "alljobmitra-api",
    timestamp: new Date().toISOString(),
    database: process.env.DATABASE_URL ? "configured" : "not_configured",
  });
}
