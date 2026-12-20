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
      data: { activeJobs: 0, draftJobs: 0, applications: 0, shortlisted: 0, interviews: 0 },
    });
  const [activeJobs, draftJobs, applications, shortlisted, interviews] = await Promise.all([
    prisma.job.count({ where: { companyId: membership.companyId, status: "PUBLISHED" } }),
    prisma.job.count({ where: { companyId: membership.companyId, status: "DRAFT" } }),
    prisma.jobApplication.count({ where: { job: { companyId: membership.companyId } } }),
    prisma.jobApplication.count({ where: { job: { companyId: membership.companyId }, status: "SHORTLISTED" } }),
    prisma.interview.count({
      where: { application: { job: { companyId: membership.companyId } }, scheduledAt: { gte: new Date() } },
    }),
  ]);
  return NextResponse.json({ success: true, data: { activeJobs, draftJobs, applications, shortlisted, interviews } });
}
