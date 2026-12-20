import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const withdrawals = await prisma.withdrawalRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { requestedAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { withdrawals } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({ amount: z.coerce.number().positive().min(500), idempotencyKey: z.string().min(8).max(100).optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid withdrawal request", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const wallet = await prisma.wallet.findFirst({
    where: { ownerId: session.user.id, type: "WORKER", currency: "INR" },
  });
  if (!wallet) return NextResponse.json({ success: false, message: "Worker wallet not found" }, { status: 404 });
  const available = Number(wallet.balance) - Number(wallet.held);
  if (available < parsed.data.amount)
    return NextResponse.json({ success: false, message: "Insufficient available balance" }, { status: 409 });
  if (!process.env.RAZORPAYX_ACCOUNT_CONFIG)
    return NextResponse.json({ success: false, message: "Payout provider is not configured" }, { status: 503 });
  const withdrawal = await prisma.withdrawalRequest.create({
    data: {
      walletId: wallet.id,
      userId: session.user.id,
      amount: parsed.data.amount.toFixed(2),
      status: "REQUESTED",
      provider: "RAZORPAYX",
    },
  });
  await prisma.financialAuditLog.create({
    data: {
      actorId: session.user.id,
      action: "WITHDRAWAL_REQUESTED",
      entityType: "WITHDRAWAL",
      entityId: withdrawal.id,
      metadata: { amount: parsed.data.amount },
    },
  });
  return NextResponse.json(
    { success: true, message: "Withdrawal request submitted", data: { id: withdrawal.id, status: withdrawal.status } },
    { status: 201 },
  );
}
