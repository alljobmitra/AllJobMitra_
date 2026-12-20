import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const parsed = z
    .object({ reason: z.string().trim().min(3).max(500).optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid cancellation" }, { status: 400 });
  const workerProfile = await prisma.workerProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  const current = await prisma.booking.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  const owner =
    current.customerId === session.user.id || (workerProfile && current.workerProfileId === workerProfile.id);
  if (!owner) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  if (!["REQUESTED", "ACCEPTED", "CONFIRMED", "ON_THE_WAY", "ARRIVED", "IN_PROGRESS"].includes(current.status))
    return NextResponse.json(
      { success: false, message: "Booking cannot be cancelled from its current status" },
      { status: 409 },
    );
  const worker = await prisma.workerProfile.findUnique({
    where: { id: current.workerProfileId },
    select: { userId: true },
  });
  await prisma.$transaction([
    prisma.booking.update({ where: { id }, data: { status: "CANCELLED", cancellationReason: parsed.data.reason } }),
    prisma.bookingStatusHistory.create({
      data: {
        bookingId: id,
        previousStatus: current.status,
        newStatus: "CANCELLED",
        changedBy: session.user.id,
        note: parsed.data.reason,
      },
    }),
    prisma.notification.create({
      data: {
        userId: current.customerId === session.user.id ? (worker?.userId ?? current.customerId) : current.customerId,
        type: "BOOKING_CANCELLED",
        title: "Booking cancelled",
        body: `Booking ${current.bookingReference} was cancelled.`,
        link: `/customer/bookings/${id}`,
      },
    }),
  ]);
  return NextResponse.json({ success: true, message: "Booking cancelled", data: { status: "CANCELLED" } });
}
