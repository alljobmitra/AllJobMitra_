import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";
import type { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("users.read");
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 20)));
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status");
    const role = searchParams.get("role");
    const where: Prisma.UserWhereInput = {};
    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
      ];
    }
    if (status) where.accountStatus = status as never;
    if (role) where.roles = { some: { role: { name: role as never } } };
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { createdAt: "desc" },
        select: { id: true, name: true, email: true, phone: true, accountStatus: true, activeRole: true, lastLoginAt: true, createdAt: true, roles: { include: { role: true } }, workerProfile: { select: { verificationStatus: true } }, employerProfile: { select: { verificationStatus: true } } },
      }),
      prisma.user.count({ where }),
    ]);
    return NextResponse.json({ success: true, data: users.map((u) => ({ ...u, phone: u.phone ? u.phone.replace(/.(?=.{4})/g, "*") : null })), pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
