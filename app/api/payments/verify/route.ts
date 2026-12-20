import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { verifyPaymentSignature } from "@/lib/payments/razorpay";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      razorpay_order_id: z.string().min(1),
      razorpay_payment_id: z.string().min(1),
      razorpay_signature: z.string().min(1),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid payment verification request" }, { status: 400 });
  const payment = await prisma.payment.findUnique({
    where: { providerOrderId: parsed.data.razorpay_order_id },
    include: { booking: true },
  });
  if (!payment || payment.userId !== session.user.id)
    return NextResponse.json({ success: false, message: "Payment not found" }, { status: 404 });
  if (
    !verifyPaymentSignature(
      parsed.data.razorpay_order_id,
      parsed.data.razorpay_payment_id,
      parsed.data.razorpay_signature,
    )
  )
    return NextResponse.json({ success: false, message: "Invalid payment signature" }, { status: 400 });
  if (payment.status === "CAPTURED")
    return NextResponse.json({
      success: true,
      message: "Payment already verified",
      data: { paymentId: payment.id, status: payment.status },
    });

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        providerPaymentId: parsed.data.razorpay_payment_id,
        providerSignature: parsed.data.razorpay_signature,
        status: "CAPTURED",
        capturedAt: new Date(),
      },
    });
    await tx.financialAuditLog.create({
      data: {
        actorId: session.user.id,
        action: "PAYMENT_VERIFIED",
        entityType: "PAYMENT",
        entityId: payment.id,
        metadata: { providerPaymentId: parsed.data.razorpay_payment_id },
      },
    });
  });
  return NextResponse.json({
    success: true,
    message: "Payment verified",
    data: { paymentId: payment.id, status: "CAPTURED" },
  });
}
