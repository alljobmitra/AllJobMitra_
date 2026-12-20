import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("workers.verify");
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, workerProfile: true, employerProfile: true } });
    if (!target) return NextResponse.json({ success: false, error: { message: "User not found" } }, { status: 404 });
    if (target.workerProfile) await prisma.workerProfile.update({ where: { userId: id }, data: { verificationStatus: "VERIFIED" } });
    if (target.employerProfile) await prisma.employerProfile.update({ where: { userId: id }, data: { verificationStatus: "VERIFIED" } });
    const verificationCase = await prisma.verificationCase.create({ data: { subjectUserId: id, subjectType: target.workerProfile ? "WORKER" : "EMPLOYER", status: "VERIFIED" } });
    await prisma.verificationDecision.create({ data: { caseId: verificationCase.id, actorId: session.user.id, decision: "VERIFIED", reason: body.reason || "Verification approved after administrator review", metadata: { platformVerification: true } } });
    await recordAdminAudit({ actorId: session.user.id, action: "VERIFICATION_APPROVED", targetType: "User", targetId: id, reason: body.reason, metadata: { platformVerification: true } });
    return NextResponse.json({ success: true, data: { id, status: "VERIFIED" } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
