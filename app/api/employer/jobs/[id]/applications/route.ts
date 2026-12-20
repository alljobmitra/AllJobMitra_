import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({ where: { userId: session.user.id } });
  if (!membership) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || job.companyId !== membership.companyId)
    return NextResponse.json({ success: false, message: "Job not found" }, { status: 404 });
  const applications = await prisma.jobApplication.findMany({
    where: { jobId: id },
    include: {
      applicant: { select: { id: true, name: true, image: true, phone: true, email: true } },
      resume: true,
      history: { orderBy: { createdAt: "asc" } },
      interviews: true,
    },
    orderBy: { appliedAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { applications } });
}
