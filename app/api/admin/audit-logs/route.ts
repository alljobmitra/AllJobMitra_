import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("audit.read");
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") ?? 1));
    const take = 50;
    const action = request.nextUrl.searchParams.get("action") || undefined;
    const where = action ? { action: { contains: action, mode: "insensitive" as const } } : {};
    const [logs, total] = await Promise.all([
      prisma.adminAuditLog.findMany({ where, include: { actor: { select: { id: true, name: true, email: true, roles: { include: { role: true } } } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * take, take }),
      prisma.adminAuditLog.count({ where }),
    ]);
    return NextResponse.json({ success: true, data: logs, pagination: { page, pageSize: take, total, totalPages: Math.ceil(total / take) } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
