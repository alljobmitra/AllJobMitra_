import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const range = request.nextUrl.searchParams.get("range") === "year" ? "year" : "month";
  const from = new Date();
  if (range === "year") from.setUTCFullYear(from.getUTCFullYear() - 1);
  else from.setUTCMonth(from.getUTCMonth() - 1);

  const workerProfile = await prisma.workerProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  const [customerBookings, workerBookings, applications, savedJobs] = await Promise.all([
    prisma.booking.findMany({
      where: { customerId: session.user.id, createdAt: { gte: from } },
      select: { createdAt: true, status: true, finalAmount: true },
    }),
    workerProfile
      ? prisma.booking.findMany({
          where: { workerProfileId: workerProfile.id, createdAt: { gte: from } },
          select: { createdAt: true, status: true, finalAmount: true },
        })
      : [],
    prisma.jobApplication.findMany({
      where: { applicantId: session.user.id, appliedAt: { gte: from } },
      select: { appliedAt: true, status: true },
    }),
    prisma.savedJob.count({ where: { userId: session.user.id } }),
  ]);
  const bucket = (items: Array<{ createdAt?: Date; appliedAt?: Date }>) => {
    const result = new Map<string, number>();
    for (const item of items) {
      const date = item.createdAt || item.appliedAt;
      if (!date) continue;
      const key =
        range === "year"
          ? `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
          : date.toISOString().slice(0, 10);
      result.set(key, (result.get(key) || 0) + 1);
    }
    return Array.from(result.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  };
  return NextResponse.json({
    success: true,
    data: {
      range,
      customerBookingTrend: bucket(customerBookings),
      workerBookingTrend: bucket(workerBookings),
      applicationTrend: bucket(applications),
      savedJobs,
    },
  });
}
