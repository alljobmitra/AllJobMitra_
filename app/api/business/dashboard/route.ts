import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({ where: { userId: session.user.id } });
  if (!membership)
    return NextResponse.json({
      success: true,
      data: { workers: 0, pendingInvitations: 0, activeAssignments: 0, completedAssignments: 0 },
    });
  const [workers, pendingInvitations, activeAssignments, completedAssignments] = await Promise.all([
    prisma.workerServiceAssignment.count({ where: { companyId: membership.companyId } }),
    prisma.workerInvitation.count({ where: { companyId: membership.companyId, status: "PENDING" } }),
    prisma.workerServiceAssignment.count({
      where: {
        companyId: membership.companyId,
        booking: { status: { in: ["ACCEPTED", "CONFIRMED", "ON_THE_WAY", "ARRIVED", "IN_PROGRESS"] } },
      },
    }),
    prisma.workerServiceAssignment.count({
      where: { companyId: membership.companyId, booking: { status: "COMPLETED" } },
    }),
  ]);
  return NextResponse.json({
    success: true,
    data: { workers, pendingInvitations, activeAssignments, completedAssignments },
  });
}
