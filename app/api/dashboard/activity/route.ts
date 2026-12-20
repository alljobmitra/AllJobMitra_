import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const page = Math.min(Math.max(Number(request.nextUrl.searchParams.get("page") ?? 1), 1), 1000);
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 20), 1), 100);
  const [items, total] = await Promise.all([
    prisma.activityLog.findMany({
      where: { OR: [{ actorId: session.user.id }, { visibility: "PUBLIC" }] },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.activityLog.count({ where: { OR: [{ actorId: session.user.id }, { visibility: "PUBLIC" }] } }),
  ]);
  return NextResponse.json({ success: true, data: { items, pagination: { page, limit, total } } });
}
