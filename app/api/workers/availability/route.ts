import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { publishOutboxEvent } from "@/lib/realtime/pusher";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const profile = await prisma.workerProfile.findUnique({
    where: { userId: session.user.id },
    include: { availability: true, serviceAreas: true },
  });
  if (!profile) return NextResponse.json({ success: false, message: "Worker not found" }, { status: 404 });
  return NextResponse.json({
    success: true,
    data: {
      status: profile.availabilityStatus,
      availability: profile.availability,
      serviceAreas: profile.serviceAreas,
    },
  });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const parsed = z
    .object({ status: z.enum(["AVAILABLE", "BUSY", "UNAVAILABLE"]), reason: z.string().max(500).optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid availability" }, { status: 400 });
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });
  await prisma.workerProfile.update({ where: { id: profile.id }, data: { availabilityStatus: parsed.data.status } });
  await prisma.activityLog.create({
    data: {
      actorId: session.user.id,
      entityType: "WORKER_PROFILE",
      entityId: profile.id,
      action: "AVAILABILITY_CHANGED",
      metadata: { status: parsed.data.status, reason: parsed.data.reason },
      visibility: "PRIVATE",
    },
  });
  await publishOutboxEvent({
    eventType: parsed.data.status === "AVAILABLE" ? "WORKER_AVAILABLE" : "WORKER_UNAVAILABLE",
    recipientId: session.user.id,
    actorId: session.user.id,
    entityType: "WORKER_PROFILE",
    entityId: profile.id,
    payload: { status: parsed.data.status },
  });
  return NextResponse.json({ success: true, message: "Availability updated", data: { status: parsed.data.status } });
}
