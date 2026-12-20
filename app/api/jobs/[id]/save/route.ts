import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

async function resolveJob(id: string) {
  return prisma.job.findFirst({ where: { OR: [{ id }, { slug: id }], status: "PUBLISHED" } });
}

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const job = await resolveJob(id);
  if (!job) return NextResponse.json({ success: false, message: "Job not found" }, { status: 404 });
  await prisma.savedJob.upsert({
    where: { userId_jobId: { userId: session.user.id, jobId: job.id } },
    update: {},
    create: { userId: session.user.id, jobId: job.id },
  });
  return NextResponse.json({ success: true, message: "Job saved", data: {} });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const job = await resolveJob(id);
  if (!job) return NextResponse.json({ success: false, message: "Job not found" }, { status: 404 });
  await prisma.savedJob.deleteMany({ where: { userId: session.user.id, jobId: job.id } });
  return NextResponse.json({ success: true, message: "Saved job removed", data: {} });
}
