import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { publishOutboxEvent } from "@/lib/realtime/pusher";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!profile || !booking || booking.workerProfileId !== profile.id)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  if (booking.status !== "ON_THE_WAY")
    return NextResponse.json({ success: false, message: "Invalid booking state" }, { status: 409 });
  await prisma.$transaction([
    prisma.booking.update({ where: { id }, data: { status: "ARRIVED" } }),
    prisma.bookingStatusHistory.create({
      data: {
        bookingId: id,
        previousStatus: "ON_THE_WAY",
        newStatus: "ARRIVED",
        changedBy: session.user.id,
        note: "Professional arrived",
      },
    }),
  ]);
  await publishOutboxEvent({
    eventType: "PROFESSIONAL_ARRIVED",
    recipientId: booking.customerId,
    actorId: session.user.id,
    entityType: "BOOKING",
    entityId: id,
    payload: { status: "ARRIVED" },
  });
  return NextResponse.json({ success: true, message: "Arrival recorded", data: { status: "ARRIVED" } });
}
