import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles.includes("ADMIN") && !session.user.roles.includes("SUPER_ADMIN"))
    return NextResponse.json({ success: false, message: "Administrator role required" }, { status: 403 });
  const withdrawals = await prisma.withdrawalRequest.findMany({ orderBy: { requestedAt: "desc" }, take: 100 });
  return NextResponse.json({ success: true, data: { withdrawals } });
}
