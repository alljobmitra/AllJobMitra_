import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const parsed = z
    .object({
      centerLatitude: z.coerce.number().min(-90).max(90),
      centerLongitude: z.coerce.number().min(-180).max(180),
      radiusKm: z.coerce.number().min(2).max(50),
      city: z.string().trim().max(100).optional(),
      state: z.string().trim().max(100).optional(),
      country: z.string().trim().max(100).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid service area" }, { status: 400 });
  const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ success: false, message: "Worker profile not found" }, { status: 404 });
  const area = await prisma.serviceArea.create({
    data: {
      workerProfileId: profile.id,
      centerLatitude: parsed.data.centerLatitude,
      centerLongitude: parsed.data.centerLongitude,
      radiusKm: parsed.data.radiusKm,
      city: parsed.data.city,
      state: parsed.data.state,
      country: parsed.data.country,
    },
  });
  await prisma.workerLocation.create({
    data: {
      workerProfileId: profile.id,
      latitude: parsed.data.centerLatitude,
      longitude: parsed.data.centerLongitude,
      city: parsed.data.city,
      state: parsed.data.state,
      country: parsed.data.country,
    },
  });
  return NextResponse.json({ success: true, message: "Service area added", data: { id: area.id } }, { status: 201 });
}
