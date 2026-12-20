import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("verification.manage");
    const status = request.nextUrl.searchParams.get("status");
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") ?? 1));
    const take = 20;
    const cases = await prisma.verificationCase.findMany({
      where: status ? { status: status as never } : undefined,
      include: { subjectUser: { select: { id: true, name: true, email: true, phone: true } }, documents: { where: { deletedAt: null }, select: { id: true, documentType: true, maskedLabel: true, uploadedAt: true } }, decisions: { orderBy: { createdAt: "desc" }, take: 5 } },
      orderBy: { submittedAt: "desc" }, skip: (page - 1) * take, take,
    });
    if (cases.length === 0) {
      const workers = await prisma.workerProfile.findMany({ where: status ? { verificationStatus: status as never } : undefined, include: { user: { select: { id: true, name: true, email: true } } }, take });
      const employers = await prisma.employerProfile.findMany({ where: status ? { verificationStatus: status as never } : undefined, include: { user: { select: { id: true, name: true, email: true } } }, take });
      return NextResponse.json({ success: true, data: { cases: [], workers, employers } });
    }
    return NextResponse.json({ success: true, data: cases });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
