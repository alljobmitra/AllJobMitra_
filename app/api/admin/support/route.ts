import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("support.manage");
    const status = request.nextUrl.searchParams.get("status");
    const tickets = await prisma.supportTicket.findMany({
      where: status ? { status: status as never } : undefined,
      include: { requester: { select: { id: true, name: true, email: true } }, messages: { orderBy: { createdAt: "desc" }, take: 10 } },
      orderBy: { createdAt: "desc" }, take: 50,
    });
    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
