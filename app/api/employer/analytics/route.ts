import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({ where: { userId: session.user.id } });
  if (!membership) return NextResponse.json({ success: true, data: { jobs: [], applications: [], interviews: 0 } });
  const jobs = await prisma.job.findMany({
    where: { companyId: membership.companyId },
    include: { _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  const applications = await prisma.jobApplication.findMany({
    where: { job: { companyId: membership.companyId } },
    select: { appliedAt: true, status: true },
  });
  const interviews = await prisma.interview.count({
    where: { application: { job: { companyId: membership.companyId } } },
  });
  const trend = new Map<string, number>();
  for (const application of applications) {
    const key = application.appliedAt.toISOString().slice(0, 10);
    trend.set(key, (trend.get(key) || 0) + 1);
  }
  return NextResponse.json({
    success: true,
    data: {
      jobs: jobs.map((job) => ({
        id: job.id,
        title: job.title,
        status: job.status,
        applications: job._count.applications,
      })),
      applicationTrend: Array.from(trend.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      interviews,
    },
  });
}
