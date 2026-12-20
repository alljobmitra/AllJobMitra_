import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, role: { in: ["OWNER", "ADMIN"] } },
  });
  if (!membership)
    return NextResponse.json({ success: false, message: "Company owner or admin role required" }, { status: 403 });
  const parsed = z
    .object({ email: z.string().email(), expiresAt: z.string().datetime().optional() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid invitation" }, { status: 400 });
  const invitedUser = await prisma.user.findUnique({
    where: { normalizedEmail: parsed.data.email.trim().toLowerCase() },
  });
  if (!invitedUser)
    return NextResponse.json(
      { success: false, message: "No AllJobMitra account found for this email" },
      { status: 404 },
    );
  await prisma.workerInvitation.upsert({
    where: { companyId_invitedUserId: { companyId: membership.companyId, invitedUserId: invitedUser.id } },
    update: {
      status: "PENDING",
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
      invitedById: session.user.id,
    },
    create: {
      companyId: membership.companyId,
      invitedUserId: invitedUser.id,
      invitedById: session.user.id,
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
    },
  });
  await prisma.notification.create({
    data: {
      userId: invitedUser.id,
      type: "NEW_BOOKING_REQUEST",
      title: "Business invitation",
      body: "A business has invited you to join its professional team.",
      link: "/account",
    },
  });
  return NextResponse.json({ success: true, message: "Worker invitation sent", data: {} }, { status: 201 });
}
