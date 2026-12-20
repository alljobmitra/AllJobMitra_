import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, role: { in: ["OWNER", "ADMIN", "RECRUITER"] } },
  });
  if (!membership) return NextResponse.json({ success: true, data: { workers: [] } });
  const assignments = await prisma.workerServiceAssignment.findMany({
    where: { companyId: membership.companyId },
    include: { workerProfile: { include: { user: { select: { id: true, name: true, email: true, image: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  const unique = new Map<string, (typeof assignments)[number]>();
  for (const assignment of assignments) unique.set(assignment.workerProfileId, assignment);
  return NextResponse.json({
    success: true,
    data: {
      workers: Array.from(unique.values()).map((assignment) => ({
        id: assignment.workerProfile.id,
        name: assignment.workerProfile.user.name,
        profession: assignment.workerProfile.profession,
        verificationStatus: assignment.workerProfile.verificationStatus,
      })),
    },
  });
}
