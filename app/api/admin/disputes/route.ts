import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("disputes.manage");
    const status = request.nextUrl.searchParams.get("status");
    const disputes = await prisma.dispute.findMany({
      where: status ? { status: status as never } : undefined,
      include: { complainant: { select: { id: true, name: true, email: true } }, respondent: { select: { id: true, name: true, email: true } }, evidence: true },
      orderBy: { createdAt: "desc" }, take: 50,
    });
    return NextResponse.json({ success: true, data: disputes });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
