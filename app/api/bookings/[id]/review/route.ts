import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({ rating: z.coerce.number().int().min(1).max(5), review: z.string().trim().max(2000).optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Rating must be from 1 to 5" }, { status: 400 });
  const { id } = await params;
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (booking.customerId !== session.user.id)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  if (booking.status !== "COMPLETED")
    return NextResponse.json({ success: false, message: "Only completed bookings can be reviewed" }, { status: 409 });
  const existing = await prisma.serviceReview.findUnique({ where: { bookingId: id } });
  if (existing)
    return NextResponse.json({ success: false, message: "This booking has already been reviewed" }, { status: 409 });
  await prisma.serviceReview.create({
    data: {
      bookingId: id,
      customerId: session.user.id,
      workerProfileId: booking.workerProfileId,
      rating: parsed.data.rating,
      review: parsed.data.review,
    },
  });
  return NextResponse.json({ success: true, message: "Review submitted", data: {} }, { status: 201 });
}
