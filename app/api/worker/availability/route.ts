import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const availabilitySchema = z.object({
  slots: z
    .array(
      z.object({
        dayOfWeek: z.coerce.number().int().min(0).max(6),
        startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        isAvailable: z.boolean().default(true),
      }),
    )
    .max(100),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const profile = await prisma.workerProfile.findUnique({
    where: { userId: session.user.id },
    include: { availability: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] } },
  });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });
  return NextResponse.json({
    success: true,
    data: { availabilityStatus: profile.availabilityStatus, slots: profile.availability },
  });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const parsed = availabilitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid availability" }, { status: 400 });
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });
  await prisma.$transaction(async (tx) => {
    await tx.workerAvailability.deleteMany({ where: { workerProfileId: profile.id } });
    await tx.workerAvailability.createMany({
      data: parsed.data.slots.map((slot) => ({ ...slot, workerProfileId: profile.id })),
    });
  });
  return NextResponse.json({ success: true, message: "Availability updated", data: {} });
}
