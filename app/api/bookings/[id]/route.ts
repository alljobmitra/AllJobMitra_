import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const workerProfile = await prisma.workerProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      service: { include: { category: true } },
      customerAddress: true,
      workerProfile: { include: { user: { select: { id: true, name: true, image: true } } } },
      statusHistory: { orderBy: { createdAt: "asc" } },
      attachments: true,
      quotes: { orderBy: { createdAt: "desc" } },
      reviews: true,
    },
  });
  if (!booking) return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (booking.customerId !== session.user.id && booking.workerProfileId !== workerProfile?.id)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  return NextResponse.json({ success: true, data: booking });
}
