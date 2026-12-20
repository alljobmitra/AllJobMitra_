import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!profile || !booking || booking.workerProfileId !== profile.id)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  await prisma.bookingLocationSession.updateMany({
    where: { bookingId: id, status: "ACTIVE" },
    data: { status: "STOPPED", stoppedAt: new Date() },
  });
  return NextResponse.json({ success: true, message: "Location sharing stopped", data: { status: "STOPPED" } });
}
