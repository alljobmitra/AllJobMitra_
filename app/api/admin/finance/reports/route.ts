import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles.includes("ADMIN") && !session.user.roles.includes("SUPER_ADMIN"))
    return NextResponse.json({ success: false, message: "Administrator role required" }, { status: 403 });
  const [payments, refunds, workerEarnings] = await Promise.all([
    prisma.payment.findMany({ select: { amount: true, status: true, createdAt: true } }),
    prisma.refund.findMany({ select: { amount: true, status: true, createdAt: true } }),
    prisma.workerEarning.findMany({
      select: { grossAmount: true, commissionAmount: true, netAmount: true, status: true, createdAt: true },
    }),
  ]);
  const trend = new Map<string, number>();
  for (const payment of payments)
    if (payment.status === "CAPTURED") {
      const key = payment.createdAt.toISOString().slice(0, 10);
      trend.set(key, (trend.get(key) || 0) + Number(payment.amount));
    }
  return NextResponse.json({
    success: true,
    data: {
      paymentTrend: Array.from(trend.entries())
        .map(([date, amount]) => ({ date, amount: Number(amount.toFixed(2)) }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      refundCount: refunds.length,
      workerEarningCount: workerEarnings.length,
    },
  });
}
