import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const requirements = await prisma.serviceRequirement.findMany({
    where: { ownerId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { requirements } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      title: z.string().trim().min(3).max(150),
      description: z.string().trim().min(10).max(2000),
      location: z.string().trim().min(3).max(200),
      city: z.string().trim().max(100).optional(),
      state: z.string().trim().max(100).optional(),
      country: z.string().trim().max(100).optional(),
      expiresAt: z.string().datetime().optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid requirement", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const requirement = await prisma.serviceRequirement.create({
    data: {
      ownerId: session.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      location: parsed.data.location,
      city: parsed.data.city,
      state: parsed.data.state,
      country: parsed.data.country,
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
    },
  });
  await prisma.activityLog.create({
    data: {
      actorId: session.user.id,
      entityType: "SERVICE_REQUIREMENT",
      entityId: requirement.id,
      action: "CREATED",
      metadata: { title: requirement.title },
      visibility: "PRIVATE",
    },
  });
  return NextResponse.json(
    { success: true, message: "Service requirement created", data: { id: requirement.id } },
    { status: 201 },
  );
}
