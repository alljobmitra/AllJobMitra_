import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const favorites = await prisma.favoriteProfessional.findMany({
    where: { userId: session.user.id },
    include: { workerProfile: { include: { user: { select: { name: true, image: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { favorites } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z.object({ workerProfileId: z.string().min(1) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid favorite" }, { status: 400 });
  await prisma.favoriteProfessional.upsert({
    where: { userId_workerProfileId: { userId: session.user.id, workerProfileId: parsed.data.workerProfileId } },
    update: {},
    create: { userId: session.user.id, workerProfileId: parsed.data.workerProfileId },
  });
  return NextResponse.json({ success: true, message: "Professional saved", data: {} });
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z.object({ workerProfileId: z.string().min(1) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid favorite" }, { status: 400 });
  await prisma.favoriteProfessional.deleteMany({
    where: { userId: session.user.id, workerProfileId: parsed.data.workerProfileId },
  });
  return NextResponse.json({ success: true, message: "Favorite removed", data: {} });
}
