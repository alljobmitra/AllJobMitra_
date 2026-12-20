import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("moderation.manage");
    const status = request.nextUrl.searchParams.get("status");
    const cases = await prisma.moderationCase.findMany({
      where: status ? { status: status as never } : undefined,
      include: { actions: { orderBy: { createdAt: "desc" }, take: 5 } },
      orderBy: { createdAt: "desc" }, take: 50,
    });
    return NextResponse.json({ success: true, data: cases });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
