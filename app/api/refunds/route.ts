import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const refunds = await prisma.refund.findMany({
    where: { payment: { userId: session.user.id } },
    include: { payment: { select: { id: true, providerOrderId: true, amount: true, currency: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { refunds } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      paymentId: z.string().min(1),
      amount: z.coerce.number().positive(),
      reason: z.string().trim().min(3).max(1000),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid refund request" }, { status: 400 });
  const payment = await prisma.payment.findUnique({ where: { id: parsed.data.paymentId } });
  if (!payment || payment.userId !== session.user.id)
    return NextResponse.json({ success: false, message: "Payment not found" }, { status: 404 });
  if (payment.status !== "CAPTURED" && payment.status !== "PARTIALLY_REFUNDED")
    return NextResponse.json({ success: false, message: "Payment is not refundable" }, { status: 409 });
  const priorRefunds = await prisma.refund.aggregate({
    where: { paymentId: payment.id, status: { in: ["APPROVED", "PROCESSING", "COMPLETED"] } },
    _sum: { amount: true },
  });
  const refunded = Number(priorRefunds._sum.amount || 0);
  const requested = parsed.data.amount;
  if (refunded + requested > Number(payment.amount))
    return NextResponse.json({ success: false, message: "Refund amount exceeds refundable balance" }, { status: 409 });
  const refund = await prisma.refund.create({
    data: {
      paymentId: payment.id,
      amount: requested.toFixed(2),
      reason: parsed.data.reason,
      status: "REQUESTED",
      requestedBy: session.user.id,
    },
  });
  await prisma.financialAuditLog.create({
    data: {
      actorId: session.user.id,
      action: "REFUND_REQUESTED",
      entityType: "REFUND",
      entityId: refund.id,
      metadata: { paymentId: payment.id, amount: requested },
    },
  });
  return NextResponse.json(
    { success: true, message: "Refund request submitted", data: { id: refund.id, status: refund.status } },
    { status: 201 },
  );
}
