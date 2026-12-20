import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z.object({ action: z.enum(["export", "delete-request"]), reason: z.string().trim().max(500).optional() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid privacy request" }, { status: 400 });

  if (parsed.data.action === "export") {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, phone: true, image: true, accountStatus: true, activeRole: true, createdAt: true, customerProfile: true, workerProfile: true, jobSeekerProfile: true, employerProfile: true, notificationPreference: true },
    });
    await prisma.adminAuditLog.create({ data: { actorId: session.user.id, action: "DATA_EXPORT_REQUESTED", targetType: "User", targetId: session.user.id } });
    return NextResponse.json({ success: true, data: { exportGeneratedAt: new Date().toISOString(), profile: user } });
  }

  if (!parsed.data.reason || parsed.data.reason.length < 3) return NextResponse.json({ success: false, message: "A reason is required for a deletion request" }, { status: 400 });
  await prisma.user.update({ where: { id: session.user.id }, data: { accountStatus: "DEACTIVATED" } });
  await prisma.adminAuditLog.create({ data: { actorId: session.user.id, action: "DATA_DELETION_REQUESTED", targetType: "User", targetId: session.user.id, reason: parsed.data.reason } });
  return NextResponse.json({ success: true, message: "Account deactivated while deletion review is processed" });
}
