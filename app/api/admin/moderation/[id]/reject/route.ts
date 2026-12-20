import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("moderation.manage");
    const { id } = await context.params;
    const body = await request.json();
    if (!body.reason || body.reason.trim().length < 3) return NextResponse.json({ success: false, error: { message: "A moderation reason is required" } }, { status: 400 });
    const moderated = await prisma.moderationCase.update({ where: { id }, data: { status: body.restore ? "RESTORED" : "REMOVED", reason: body.reason, resolvedBy: session.user.id, resolvedAt: new Date() } });
    await prisma.moderationAction.create({ data: { caseId: id, actorId: session.user.id, status: body.restore ? "RESTORED" : "REMOVED", reason: body.reason } });
    if (moderated.entityType === "JOB") {
      await prisma.job.update({ where: { id: moderated.entityId }, data: { status: body.restore ? "PUBLISHED" : "REJECTED" } });
    }
    await recordAdminAudit({ actorId: session.user.id, action: body.restore ? "MODERATION_RESTORED" : "MODERATION_REMOVED", targetType: moderated.entityType, targetId: moderated.entityId, reason: body.reason });
    return NextResponse.json({ success: true, data: moderated });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
