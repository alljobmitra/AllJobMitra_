import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { canTransition } from "@/lib/services/booking-lifecycle";
import { publishOutboxEvent } from "@/lib/realtime/pusher";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const current = await tx.booking.findUnique({ where: { id } });
      if (!current || current.workerProfileId !== profile.id) throw new Error("NOT_FOUND");
      if (!canTransition(current.status, "ACCEPTED")) throw new Error("INVALID_TRANSITION");
      const updated = await tx.booking.updateMany({
        where: { id, status: "REQUESTED", workerProfileId: profile.id },
        data: { status: "ACCEPTED", acceptedAt: new Date() },
      });
      if (updated.count !== 1) throw new Error("CONCURRENT_ACCEPT");
      await tx.bookingStatusHistory.create({
        data: {
          bookingId: id,
          previousStatus: "REQUESTED",
          newStatus: "ACCEPTED",
          changedBy: session.user.id,
          note: "Worker accepted the service request",
        },
      });
      await tx.notification.create({
        data: {
          userId: current.customerId,
          type: "BOOKING_ACCEPTED",
          title: "Booking accepted",
          body: `Booking ${current.bookingReference} was accepted.`,
          link: `/customer/bookings/${id}`,
        },
      });
      return tx.booking.findUnique({ where: { id } });
    });
    await publishOutboxEvent({
      eventType: "BOOKING_ACCEPTED",
      recipientId: booking?.customerId || "",
      actorId: session.user.id,
      entityType: "BOOKING",
      entityId: id,
      payload: { status: "ACCEPTED" },
    });
    return NextResponse.json({
      success: true,
      message: "Booking accepted",
      data: { id: booking?.id, status: booking?.status },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "NOT_FOUND")
      return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
    if (message === "INVALID_TRANSITION")
      return NextResponse.json(
        { success: false, message: "Booking cannot be accepted from its current status" },
        { status: 409 },
      );
    if (message === "CONCURRENT_ACCEPT")
      return NextResponse.json(
        { success: false, message: "Booking has already been accepted or changed" },
        { status: 409 },
      );
    return NextResponse.json({ success: false, message: "Unable to accept booking" }, { status: 500 });
  }
}
