import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { getRazorpay, razorpayConfigured, inrToPaise } from "@/lib/payments/razorpay";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({ bookingId: z.string().min(1), idempotencyKey: z.string().min(8).max(100).optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid payment request" }, { status: 400 });
  const booking = await prisma.booking.findUnique({ where: { id: parsed.data.bookingId } });
  if (!booking || booking.customerId !== session.user.id)
    return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (!["CONFIRMED", "IN_PROGRESS", "COMPLETED"].includes(booking.status))
    return NextResponse.json({ success: false, message: "Booking is not eligible for payment" }, { status: 409 });
  const existing = parsed.data.idempotencyKey
    ? await prisma.payment.findUnique({ where: { idempotencyKey: parsed.data.idempotencyKey } })
    : null;
  if (existing)
    return NextResponse.json({
      success: true,
      message: "Existing payment order",
      data: {
        paymentId: existing.id,
        providerOrderId: existing.providerOrderId,
        amount: existing.amount.toString(),
        currency: existing.currency,
      },
    });
  const payable = booking.finalAmount ?? booking.quotedAmount;
  if (!payable || Number(payable) <= 0)
    return NextResponse.json({ success: false, message: "The final payable amount is not available" }, { status: 422 });
  if (!razorpayConfigured())
    return NextResponse.json({ success: false, message: "Razorpay is not configured" }, { status: 503 });
  const razorpay = getRazorpay();
  if (!razorpay) return NextResponse.json({ success: false, message: "Razorpay is not configured" }, { status: 503 });
  const amount = payable.toFixed(2);
  const paise = inrToPaise(amount);
  const providerOrder = await razorpay.orders.create({
    amount: paise,
    currency: "INR",
    receipt: booking.bookingReference,
    notes: { bookingId: booking.id, userId: session.user.id },
  });
  const payment = await prisma.payment.create({
    data: {
      bookingId: booking.id,
      userId: session.user.id,
      providerOrderId: providerOrder.id,
      currency: "INR",
      amount,
      idempotencyKey: parsed.data.idempotencyKey,
      status: "CREATED",
    },
  });
  await prisma.financialAuditLog.create({
    data: {
      actorId: session.user.id,
      action: "PAYMENT_ORDER_CREATED",
      entityType: "PAYMENT",
      entityId: payment.id,
      metadata: { bookingId: booking.id, providerOrderId: providerOrder.id, amount },
    },
  });
  return NextResponse.json(
    {
      success: true,
      message: "Payment order created",
      data: {
        paymentId: payment.id,
        providerOrderId: providerOrder.id,
        amount,
        currency: "INR",
        publicKey: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
      },
    },
    { status: 201 },
  );
}
