import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const page = Math.min(Math.max(Number(request.nextUrl.searchParams.get("page") ?? 1), 1), 1000);
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 20), 1), 100);
  const [items, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.notification.count({ where: { userId: session.user.id } }),
    prisma.notification.count({ where: { userId: session.user.id, isRead: false } }),
  ]);
  return NextResponse.json({ success: true, data: { items, unreadCount, pagination: { page, limit, total } } });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const json = await request.json().catch(() => null);
  if (json?.markAll)
    await prisma.notification.updateMany({ where: { userId: session.user.id, isRead: false }, data: { isRead: true } });
  else if (typeof json?.id === "string")
    await prisma.notification.updateMany({ where: { id: json.id, userId: session.user.id }, data: { isRead: true } });
  else return NextResponse.json({ success: false, message: "Invalid notification action" }, { status: 400 });
  return NextResponse.json({ success: true, message: "Notifications updated", data: {} });
}
