import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile required" }, { status: 403 });
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking || booking.workerProfileId !== profile.id)
    return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (!["CONFIRMED", "ON_THE_WAY", "ARRIVED", "IN_PROGRESS"].includes(booking.status))
    return NextResponse.json(
      { success: false, message: "Location sharing is not eligible for this booking" },
      { status: 409 },
    );
  const sessionRecord = await prisma.bookingLocationSession.upsert({
    where: { bookingId: id },
    update: { status: "ACTIVE", stoppedAt: null, startedAt: new Date() },
    create: { bookingId: id, workerProfileId: profile.id, status: "ACTIVE" },
  });
  return NextResponse.json({
    success: true,
    message: "Location sharing started",
    data: { id: sessionRecord.id, status: sessionRecord.status },
  });
}
