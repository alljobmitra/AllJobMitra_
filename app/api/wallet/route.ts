import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const wallets = await prisma.wallet.findMany({ where: { ownerId: session.user.id }, orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ success: true, data: { wallets } });
}
