import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({ where: { userId: session.user.id } });
  if (!membership) return NextResponse.json({ success: true, data: { members: [] } });
  const members = await prisma.companyMember.findMany({
    where: { companyId: membership.companyId },
    include: { user: { select: { id: true, name: true, email: true, image: true } } },
    orderBy: { joinedAt: "asc" },
  });
  return NextResponse.json({
    success: true,
    data: {
      members: members.map((member) => ({
        id: member.id,
        role: member.role,
        permissions: member.permissions,
        user: member.user,
      })),
    },
  });
}
