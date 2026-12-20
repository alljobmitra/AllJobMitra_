import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("fraud.review");
    const { id } = await context.params;
    const body = await request.json();
    if (!body.status || !body.note) return NextResponse.json({ success: false, error: { message: "status and note are required" } }, { status: 400 });
    const allowed = ["OPEN", "INVESTIGATING", "ESCALATED", "CONFIRMED", "DISMISSED", "CLOSED"];
    if (!allowed.includes(body.status)) return NextResponse.json({ success: false, error: { message: "Invalid review status" } }, { status: 400 });
    const alert = await prisma.fraudAlert.update({ where: { id }, data: { status: body.status, decision: body.decision, decisionReason: body.reason, assignedTo: body.assignedTo, reviewedAt: new Date() } });
    await prisma.fraudInvestigation.create({ data: { alertId: id, actorId: session.user.id, note: body.note, decision: body.decision, metadata: body.reason ? { reason: body.reason } : undefined } });
    await recordAdminAudit({ actorId: session.user.id, action: "FRAUD_ALERT_REVIEWED", targetType: alert.subjectType, targetId: alert.subjectId ?? id, reason: body.reason, metadata: { status: body.status } });
    return NextResponse.json({ success: true, data: alert });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
