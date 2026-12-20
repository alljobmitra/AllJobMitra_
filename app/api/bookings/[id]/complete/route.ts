import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { publishOutboxEvent } from "@/lib/realtime/pusher";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const parsed = z
    .object({ finalAmount: z.coerce.number().positive().optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid completion details" }, { status: 400 });
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking || booking.workerProfileId !== profile.id)
    return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (booking.status !== "IN_PROGRESS")
    return NextResponse.json({ success: false, message: "Booking cannot be completed at this stage" }, { status: 409 });
  await prisma.$transaction([
    prisma.booking.update({
      where: { id },
      data: { status: "COMPLETED", completedAt: new Date(), finalAmount: parsed.data.finalAmount },
    }),
    prisma.bookingStatusHistory.create({
      data: {
        bookingId: id,
        previousStatus: "IN_PROGRESS",
        newStatus: "COMPLETED",
        changedBy: session.user.id,
        note: "Worker completed the service",
      },
    }),
    prisma.bookingLocationSession.updateMany({
      where: { bookingId: id, status: "ACTIVE" },
      data: { status: "STOPPED", stoppedAt: new Date() },
    }),
    prisma.notification.create({
      data: {
        userId: booking.customerId,
        type: "SERVICE_COMPLETED",
        title: "Service completed",
        body: `Booking ${booking.bookingReference} is complete. You may leave a review.`,
        link: `/customer/bookings/${id}`,
      },
    }),
  ]);
  await publishOutboxEvent({
    eventType: "SERVICE_COMPLETED",
    recipientId: booking.customerId,
    actorId: session.user.id,
    entityType: "BOOKING",
    entityId: id,
    payload: { status: "COMPLETED" },
  });
  return NextResponse.json({ success: true, message: "Booking completed", data: { status: "COMPLETED" } });
}
