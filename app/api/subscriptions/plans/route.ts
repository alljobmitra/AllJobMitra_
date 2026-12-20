import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const plans = await prisma.subscriptionPlan.findMany({ where: { active: true }, orderBy: { price: "asc" } });
  return NextResponse.json({ success: true, data: { plans } });
}
