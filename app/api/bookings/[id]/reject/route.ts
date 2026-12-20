import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });
  const { id } = await params;
  const parsed = z
    .object({ reason: z.string().trim().min(3).max(500).optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid rejection" }, { status: 400 });
  await prisma
    .$transaction(async (tx) => {
      const current = await tx.booking.findUnique({ where: { id } });
      if (!current || current.workerProfileId !== profile.id || current.status !== "REQUESTED")
        throw new Error("NOT_REJECTABLE");
      await tx.booking.update({ where: { id }, data: { status: "REJECTED", cancellationReason: parsed.data.reason } });
      await tx.bookingStatusHistory.create({
        data: {
          bookingId: id,
          previousStatus: "REQUESTED",
          newStatus: "REJECTED",
          changedBy: session.user.id,
          note: parsed.data.reason,
        },
      });
      await tx.notification.create({
        data: {
          userId: current.customerId,
          type: "BOOKING_REJECTED",
          title: "Booking rejected",
          body: `Booking ${current.bookingReference} was rejected.`,
          link: `/customer/bookings/${id}`,
        },
      });
    })
    .catch((error) => {
      throw error;
    });
  return NextResponse.json({ success: true, message: "Booking rejected", data: { status: "REJECTED" } });
}
