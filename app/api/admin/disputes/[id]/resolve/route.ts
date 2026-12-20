import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("disputes.manage");
    const { id } = await context.params;
    const body = await request.json();
    if (!body.status || !body.resolution) return NextResponse.json({ success: false, error: { message: "status and resolution are required" } }, { status: 400 });
    const allowed = ["UNDER_REVIEW", "WAITING_FOR_RESPONSE", "ESCALATED", "RESOLVED", "REJECTED", "CLOSED"];
    if (!allowed.includes(body.status)) return NextResponse.json({ success: false, error: { message: "Invalid dispute status" } }, { status: 400 });
    const dispute = await prisma.dispute.update({ where: { id }, data: { status: body.status, resolution: body.resolution, assignedTo: body.assignedTo, refundAmount: body.refundAmount ? body.refundAmount : undefined } });
    await recordAdminAudit({ actorId: session.user.id, action: "DISPUTE_RESOLVED", targetType: "Dispute", targetId: id, reason: body.resolution, metadata: { status: body.status, refundAmount: body.refundAmount } });
    return NextResponse.json({ success: true, data: dispute });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
