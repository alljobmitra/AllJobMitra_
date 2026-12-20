import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("users.read");
    const to = request.nextUrl.searchParams.get("to") ? new Date(request.nextUrl.searchParams.get("to")!) : new Date();
    const days = Number(request.nextUrl.searchParams.get("days") ?? 30);
    const from = request.nextUrl.searchParams.get("from") ? new Date(request.nextUrl.searchParams.get("from")!) : new Date(to.getTime() - days * 86400000);
    const [total, registrations, activeRoles, cityDistribution] = await Promise.all([
      prisma.user.count({ where: { createdAt: { gte: from, lte: to } } }),
      prisma.user.findMany({ where: { createdAt: { gte: from, lte: to } }, select: { createdAt: true } }),
      prisma.role.findMany({ include: { _count: { select: { users: true } } } }),
      prisma.customerProfile.groupBy({ by: ["city"], _count: { _all: true }, where: { city: { not: null } } }),
    ]);
    const trendMap = new Map<string, number>();
    registrations.forEach((u) => { const key = u.createdAt.toISOString().slice(0, 10); trendMap.set(key, (trendMap.get(key) ?? 0) + 1); });
    return NextResponse.json({ success: true, data: { from: from.toISOString(), to: to.toISOString(), total, trend: [...trendMap.entries()].map(([date, count]) => ({ date, count })), roleDistribution: activeRoles.map((r) => ({ role: r.name, count: r._count.users })), locationDistribution: cityDistribution.map((r) => ({ city: r.city, count: r._count._all })) } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
