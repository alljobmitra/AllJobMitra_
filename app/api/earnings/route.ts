import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile)
    return NextResponse.json({
      success: true,
      data: { earnings: [], summary: { pending: "0.00", available: "0.00", paidOut: "0.00", held: "0.00" } },
    });
  const earnings = await prisma.workerEarning.findMany({
    where: { workerProfileId: profile.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const summary = earnings.reduce(
    (acc, entry) => {
      const amount = Number(entry.netAmount);
      if (entry.status === "PENDING") acc.pending += amount;
      if (entry.status === "AVAILABLE") acc.available += amount;
      if (entry.status === "ON_HOLD") acc.held += amount;
      if (entry.status === "PAID_OUT") acc.paidOut += amount;
      return acc;
    },
    { pending: 0, available: 0, held: 0, paidOut: 0 },
  );
  return NextResponse.json({
    success: true,
    data: {
      earnings,
      summary: {
        pending: summary.pending.toFixed(2),
        available: summary.available.toFixed(2),
        held: summary.held.toFixed(2),
        paidOut: summary.paidOut.toFixed(2),
      },
    },
  });
}
