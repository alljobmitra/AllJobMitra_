import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const parsed = z
    .object({
      laborAmount: z.coerce.number().nonnegative(),
      materialAmount: z.coerce.number().nonnegative(),
      additionalCharges: z.coerce.number().nonnegative(),
      description: z.string().trim().max(1000).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid quotation" }, { status: 400 });
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking || booking.workerProfileId !== profile.id)
    return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (!["ACCEPTED", "CONFIRMED"].includes(booking.status))
    return NextResponse.json(
      { success: false, message: "Quotation cannot be submitted at this stage" },
      { status: 409 },
    );
  const totalAmount = parsed.data.laborAmount + parsed.data.materialAmount + parsed.data.additionalCharges;
  const quote = await prisma.$transaction(async (tx) => {
    await tx.bookingQuote.updateMany({ where: { bookingId: id, status: "PENDING" }, data: { status: "EXPIRED" } });
    const created = await tx.bookingQuote.create({
      data: {
        bookingId: id,
        workerProfileId: profile.id,
        laborAmount: parsed.data.laborAmount,
        materialAmount: parsed.data.materialAmount,
        additionalCharges: parsed.data.additionalCharges,
        totalAmount,
        description: parsed.data.description,
      },
    });
    await tx.booking.update({ where: { id }, data: { quotedAmount: totalAmount } });
    await tx.notification.create({
      data: {
        userId: booking.customerId,
        type: "QUOTATION_RECEIVED",
        title: "Quotation received",
        body: `A quotation was received for booking ${booking.bookingReference}.`,
        link: `/customer/bookings/${id}`,
      },
    });
    return created;
  });
  return NextResponse.json(
    { success: true, message: "Quotation submitted", data: { id: quote.id, totalAmount } },
    { status: 201 },
  );
}
