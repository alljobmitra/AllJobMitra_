import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, role: { in: ["OWNER", "ADMIN", "RECRUITER"] } },
  });
  if (!membership) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || job.companyId !== membership.companyId)
    return NextResponse.json({ success: false, message: "Job not found" }, { status: 404 });
  if (!job.title || !job.description || !job.categoryId)
    return NextResponse.json({ success: false, message: "Job is incomplete" }, { status: 422 });
  if (job.applicationDeadline && job.applicationDeadline <= new Date())
    return NextResponse.json({ success: false, message: "Application deadline has passed" }, { status: 422 });
  const updated = await prisma.job.update({ where: { id }, data: { status: "PUBLISHED", publishedAt: new Date() } });
  return NextResponse.json({
    success: true,
    message: "Job published",
    data: { id: updated.id, status: updated.status },
  });
}
