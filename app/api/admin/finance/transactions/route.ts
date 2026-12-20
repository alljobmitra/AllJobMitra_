import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles.includes("ADMIN") && !session.user.roles.includes("SUPER_ADMIN"))
    return NextResponse.json({ success: false, message: "Administrator role required" }, { status: 403 });
  const page = Math.min(Math.max(Number(request.nextUrl.searchParams.get("page") ?? 1), 1), 1000);
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 20), 1), 100);
  const [payments, total] = await Promise.all([
    prisma.payment.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.payment.count(),
  ]);
  return NextResponse.json({ success: true, data: { payments, pagination: { page, limit, total } } });
}
