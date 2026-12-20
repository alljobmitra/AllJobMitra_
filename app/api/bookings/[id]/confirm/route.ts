import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (booking.customerId !== session.user.id)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  if (booking.status !== "ACCEPTED")
    return NextResponse.json({ success: false, message: "Booking cannot be confirmed at this stage" }, { status: 409 });
  await prisma.$transaction([
    prisma.booking.update({ where: { id }, data: { status: "CONFIRMED" } }),
    prisma.bookingStatusHistory.create({
      data: {
        bookingId: id,
        previousStatus: "ACCEPTED",
        newStatus: "CONFIRMED",
        changedBy: session.user.id,
        note: "Customer confirmed the agreed service",
      },
    }),
  ]);
  return NextResponse.json({ success: true, message: "Booking confirmed", data: { status: "CONFIRMED" } });
}
