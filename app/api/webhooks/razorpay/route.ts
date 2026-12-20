import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { verifyWebhookSignature } from "@/lib/payments/razorpay";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(rawBody, signature))
    return NextResponse.json({ success: false, message: "Invalid webhook signature" }, { status: 400 });
  const event = JSON.parse(rawBody);
  const eventId =
    typeof event?.account_id === "string" && typeof event?.event === "string"
      ? `${event.event}:${event.account_id}:${event.payload?.payment?.entity?.id || event.payload?.refund?.entity?.id || event.payload?.order?.entity?.id || "unknown"}`
      : `razorpay:${Date.now()}`;
  const existing = await prisma.paymentWebhookEvent
    .findUnique({ where: { provider_providerEventId: { provider: "RAZORPAY", providerEventId: eventId } } })
    .catch(() => null);
  if (existing?.processed) return NextResponse.json({ success: true, message: "Webhook already processed", data: {} });

  const webhook =
    existing ||
    (await prisma.paymentWebhookEvent.create({
      data: {
        provider: "RAZORPAY",
        providerEventId: eventId,
        eventType: event.event || "unknown",
        payload: event,
        signatureValid: true,
      },
    }));
  await prisma
    .$transaction(async (tx) => {
      const paymentEntity = event.payload?.payment?.entity;
      if (paymentEntity?.order_id) {
        await tx.payment.updateMany({
          where: { providerOrderId: paymentEntity.order_id },
          data: {
            providerPaymentId: paymentEntity.id,
            status: event.event === "payment.failed" ? "FAILED" : "CAPTURED",
            method: paymentEntity.method,
            failureCode: paymentEntity.error_code,
            failureReason: paymentEntity.error_description,
            capturedAt: event.event === "payment.captured" ? new Date() : undefined,
          },
        });
      }
      await tx.paymentWebhookEvent.update({
        where: { id: webhook.id },
        data: { processed: true, processedAt: new Date() },
      });
    })
    .catch(async (error) => {
      await prisma.paymentWebhookEvent.update({
        where: { id: webhook.id },
        data: { error: error instanceof Error ? error.message : "Webhook processing failed" },
      });
    });
  return NextResponse.json({ success: true, message: "Webhook processed", data: {} });
}
