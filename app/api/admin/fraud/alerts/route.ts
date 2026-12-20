import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("fraud.review");
    const status = request.nextUrl.searchParams.get("status");
    const risk = request.nextUrl.searchParams.get("risk");
    const alerts = await prisma.fraudAlert.findMany({
      where: { ...(status ? { status: status as never } : {}), ...(risk ? { riskLevel: risk as never } : {}) },
      include: { subjectUser: { select: { id: true, name: true, email: true, accountStatus: true } }, investigations: { orderBy: { createdAt: "desc" }, take: 10 } },
      orderBy: { createdAt: "desc" }, take: 50,
    });
    return NextResponse.json({ success: true, data: alerts });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdminPermission("fraud.review");
    const body = await request.json();
    if (!body.subjectType || !body.indicators) return NextResponse.json({ success: false, error: { message: "subjectType and indicators are required" } }, { status: 400 });
    const alert = await prisma.fraudAlert.create({ data: { subjectUserId: body.subjectUserId, subjectType: body.subjectType, subjectId: body.subjectId, transactionRef: body.transactionRef, riskLevel: body.riskLevel ?? "LOW", indicators: body.indicators, explanation: body.explanation } });
    await recordAdminAudit({ actorId: session.user.id, action: "FRAUD_ALERT_CREATED", targetType: body.subjectType, targetId: body.subjectId, metadata: { riskLevel: alert.riskLevel } });
    return NextResponse.json({ success: true, data: alert }, { status: 201 });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
