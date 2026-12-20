import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await requireAdminPermission("users.read");
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, phone: true, accountStatus: true, activeRole: true, lastLoginAt: true, createdAt: true, updatedAt: true, roles: { include: { role: { include: { permissions: true } } } }, workerProfile: true, employerProfile: true, customerBookings: { take: 20, orderBy: { createdAt: "desc" }, select: { id: true, bookingReference: true, status: true, createdAt: true } }, activityLogs: { take: 20, orderBy: { createdAt: "desc" } } },
    });
    if (!user) return NextResponse.json({ success: false, error: { message: "User not found" } }, { status: 404 });
    const maskedPhone = user.phone ? `${user.phone.slice(0, 2)}***${user.phone.slice(-4)}` : null;
    return NextResponse.json({ success: true, data: { ...user, phone: maskedPhone } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("users.suspend");
    const { id } = await context.params;
    const body = await request.json();
    const allowed = ["ACTIVE", "PENDING_VERIFICATION", "SUSPENDED", "RESTRICTED", "DEACTIVATED", "DELETED", "BLOCKED"];
    if (!allowed.includes(body.status)) return NextResponse.json({ success: false, error: { message: "Invalid account status" } }, { status: 400 });
    const requiresReason = ["SUSPENDED", "RESTRICTED", "DEACTIVATED", "DELETED", "BLOCKED"].includes(body.status);
    if (requiresReason && (typeof body.reason !== "string" || body.reason.trim().length < 3)) {
      return NextResponse.json({ success: false, error: { message: "A reason is required for this state change" } }, { status: 400 });
    }
    const user = await prisma.user.update({ where: { id }, data: { accountStatus: body.status as never } });
    await recordAdminAudit({ actorId: session.user.id, action: "USER_STATUS_CHANGED", targetType: "User", targetId: id, reason: body.reason, metadata: { status: body.status } });
    return NextResponse.json({ success: true, data: { id: user.id, accountStatus: user.accountStatus } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
