import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdminPermission("workers.verify");
    const { id } = await context.params;
    const body = await request.json();
    if (!body.reason || body.reason.trim().length < 3) return NextResponse.json({ success: false, error: { message: "A rejection reason is required" } }, { status: 400 });
    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, workerProfile: true, employerProfile: true } });
    if (!target) return NextResponse.json({ success: false, error: { message: "User not found" } }, { status: 404 });
    if (target.workerProfile) await prisma.workerProfile.update({ where: { userId: id }, data: { verificationStatus: "REJECTED" } });
    if (target.employerProfile) await prisma.employerProfile.update({ where: { userId: id }, data: { verificationStatus: "REJECTED" } });
    const verificationCase = await prisma.verificationCase.create({ data: { subjectUserId: id, subjectType: target.workerProfile ? "WORKER" : "EMPLOYER", status: "REJECTED", correctionNote: body.reason } });
    await prisma.verificationDecision.create({ data: { caseId: verificationCase.id, actorId: session.user.id, decision: "REJECTED", reason: body.reason } });
    await recordAdminAudit({ actorId: session.user.id, action: "VERIFICATION_REJECTED", targetType: "User", targetId: id, reason: body.reason });
    return NextResponse.json({ success: true, data: { id, status: "REJECTED" } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
