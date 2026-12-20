import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles.includes("ADMIN") && !session.user.roles.includes("SUPER_ADMIN"))
    return NextResponse.json({ success: false, message: "Administrator role required" }, { status: 403 });
  const [payments, refunds, withdrawals, subscriptions] = await Promise.all([
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: { in: ["AUTHORIZED", "CAPTURED"] } } }),
    prisma.refund.aggregate({ _sum: { amount: true } }),
    prisma.withdrawalRequest.aggregate({
      _sum: { amount: true },
      where: { status: { in: ["REQUESTED", "UNDER_REVIEW", "APPROVED", "PROCESSING"] } },
    }),
    prisma.subscription.count({ where: { status: "ACTIVE" } }),
  ]);
  return NextResponse.json({
    success: true,
    data: {
      grossTransactionVolume: payments._sum.amount?.toString() || "0.00",
      refundVolume: refunds._sum.amount?.toString() || "0.00",
      pendingWithdrawals: withdrawals._sum.amount?.toString() || "0.00",
      activeSubscriptions: subscriptions,
    },
  });
}
