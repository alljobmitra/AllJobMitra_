import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("support.manage");
    const { id } = await context.params;
    const body = await request.json();
    if (!body.assignedTo) return NextResponse.json({ success: false, error: { message: "assignedTo is required" } }, { status: 400 });
    const ticket = await prisma.supportTicket.update({ where: { id }, data: { assignedTo: body.assignedTo, status: "ASSIGNED" } });
    await recordAdminAudit({ actorId: session.user.id, action: "SUPPORT_TICKET_ASSIGNED", targetType: "SupportTicket", targetId: id, metadata: { assignedTo: body.assignedTo } });
    return NextResponse.json({ success: true, data: ticket });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
