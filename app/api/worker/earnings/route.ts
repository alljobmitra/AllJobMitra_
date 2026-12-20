import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id }, select: { id: true } });
  if (!profile) return NextResponse.json({ success: true, data: { total: "0.00", completedPayments: 0, trend: [] } });
  const range = request.nextUrl.searchParams.get("range") === "year" ? "year" : "month";
  const from = new Date();
  if (range === "year") from.setUTCFullYear(from.getUTCFullYear() - 1);
  else from.setUTCMonth(from.getUTCMonth() - 1);
  const bookings = await prisma.booking.findMany({
    where: { workerProfileId: profile.id, status: "COMPLETED", completedAt: { gte: from } },
    select: { completedAt: true, finalAmount: true, quotedAmount: true },
  });
  const trend = new Map<string, number>();
  let total = 0;
  for (const booking of bookings) {
    const amount = Number(booking.finalAmount ?? booking.quotedAmount ?? 0);
    total += amount;
    const date = booking.completedAt;
    if (date) {
      const key =
        range === "year"
          ? `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
          : date.toISOString().slice(0, 10);
      trend.set(key, (trend.get(key) || 0) + amount);
    }
  }
  return NextResponse.json({
    success: true,
    data: {
      total: total.toFixed(2),
      completedPayments: bookings.length,
      trend: Array.from(trend.entries())
        .map(([date, amount]) => ({ date, amount }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    },
  });
}
