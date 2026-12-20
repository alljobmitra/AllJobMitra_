import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("moderation.manage");
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const moderated = await prisma.moderationCase.update({ where: { id }, data: { status: "APPROVED", reason: body.reason, resolvedBy: session.user.id, resolvedAt: new Date() } });
    await prisma.moderationAction.create({ data: { caseId: id, actorId: session.user.id, status: "APPROVED", reason: body.reason || "Approved after review" } });
    await recordAdminAudit({ actorId: session.user.id, action: "MODERATION_APPROVED", targetType: moderated.entityType, targetId: moderated.entityId, reason: body.reason });
    return NextResponse.json({ success: true, data: moderated });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
