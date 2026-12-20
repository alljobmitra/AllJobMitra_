import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireSuperAdmin, recordAdminAudit } from "@/lib/admin/authorization";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSuperAdmin();
    const { id } = await context.params;
    const body = await request.json();
    if (id === session.user.id) return NextResponse.json({ success: false, error: { message: "A super-administrator cannot grant privileges to their own account" } }, { status: 403 });
    if (!body.role || !body.reason) return NextResponse.json({ success: false, error: { message: "role and reason are required" } }, { status: 400 });
    const role = await prisma.role.findUnique({ where: { name: body.role } });
    if (!role) return NextResponse.json({ success: false, error: { message: "Role not found" } }, { status: 404 });
    await prisma.userRole.upsert({ where: { userId_roleId: { userId: id, roleId: role.id } }, update: {}, create: { userId: id, roleId: role.id } });
    await recordAdminAudit({ actorId: session.user.id, action: "ADMIN_ROLE_ASSIGNED", targetType: "User", targetId: id, reason: body.reason, metadata: { role: body.role } });
    return NextResponse.json({ success: true, data: { id, role: body.role } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
