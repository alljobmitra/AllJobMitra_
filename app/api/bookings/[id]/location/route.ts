import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { publishOutboxEvent } from "@/lib/realtime/pusher";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracyMeters: z.number().min(0).max(100000).optional(),
      heading: z.number().min(0).max(360).optional(),
      speedMetersPerSecond: z.number().min(0).max(500).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid location update", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!profile || !booking || booking.workerProfileId !== profile.id)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const locationSession = await prisma.bookingLocationSession.findUnique({ where: { bookingId: id } });
  if (!locationSession || locationSession.status !== "ACTIVE")
    return NextResponse.json({ success: false, message: "Location sharing is not active" }, { status: 409 });
  const last =
    locationSession.lastLatitude && locationSession.lastLongitude
      ? { latitude: Number(locationSession.lastLatitude), longitude: Number(locationSession.lastLongitude) }
      : null;
  if (last) {
    const meters = haversineMeters(last.latitude, last.longitude, parsed.data.latitude, parsed.data.longitude);
    if (meters < 25 && parsed.data.accuracyMeters !== undefined && parsed.data.accuracyMeters < 100)
      return NextResponse.json({ success: true, message: "Location unchanged", data: { updated: false } });
  }
  await prisma.$transaction(async (tx) => {
    await tx.bookingLocationSession.update({
      where: { bookingId: id },
      data: {
        lastLatitude: parsed.data.latitude,
        lastLongitude: parsed.data.longitude,
        accuracyMeters: parsed.data.accuracyMeters,
        lastUpdatedAt: new Date(),
      },
    });
    const latest = await tx.workerLocation.findFirst({
      where: { workerProfileId: profile.id },
      orderBy: { locationUpdatedAt: "desc" },
    });
    if (latest)
      await tx.workerLocation.update({
        where: { id: latest.id },
        data: { latitude: parsed.data.latitude, longitude: parsed.data.longitude, locationUpdatedAt: new Date() },
      });
    else
      await tx.workerLocation.create({
        data: { workerProfileId: profile.id, latitude: parsed.data.latitude, longitude: parsed.data.longitude },
      });
  });
  await publishOutboxEvent({
    eventType: "LOCATION_UPDATED",
    recipientId: booking.customerId,
    actorId: session.user.id,
    entityType: "BOOKING",
    entityId: id,
    payload: {
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      accuracyMeters: parsed.data.accuracyMeters,
      heading: parsed.data.heading,
      speedMetersPerSecond: parsed.data.speedMetersPerSecond,
      updatedAt: new Date().toISOString(),
    },
  });
  return NextResponse.json({ success: true, message: "Location updated", data: { updated: true } });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { workerProfile: true, locationSession: true },
  });
  if (!booking) return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
  if (booking.customerId !== session.user.id && booking.workerProfile.userId !== session.user.id)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const location = booking.locationSession;
  if (!location || location.status !== "ACTIVE")
    return NextResponse.json({
      success: true,
      data: { status: location?.status || "STOPPED", latitude: null, longitude: null, lastUpdatedAt: null },
    });
  const stale = !location.lastUpdatedAt || Date.now() - location.lastUpdatedAt.getTime() > 5 * 60 * 1000;
  if (stale)
    return NextResponse.json({
      success: true,
      data: { status: "STALE", latitude: null, longitude: null, lastUpdatedAt: location.lastUpdatedAt },
    });
  return NextResponse.json({
    success: true,
    data: {
      status: "ACTIVE",
      latitude: location.lastLatitude,
      longitude: location.lastLongitude,
      accuracyMeters: location.accuracyMeters,
      lastUpdatedAt: location.lastUpdatedAt,
    },
  });
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = (value: number) => (value * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
