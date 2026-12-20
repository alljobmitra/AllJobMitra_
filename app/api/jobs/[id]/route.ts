import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const { id } = await params;
  const job = await prisma.job.findFirst({
    where: {
      AND: [
        { OR: [{ id }, { slug: id }] },
        { status: "PUBLISHED" },
        { OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: new Date() } }] },
      ],
    },
    include: {
      category: true,
      company: true,
      employer: {
        select: { id: true, companyName: true, companyWebsite: true, companyLocation: true, verificationStatus: true },
      },
    },
  });
  if (!job) return NextResponse.json({ success: false, message: "Job not found" }, { status: 404 });
  await prisma.jobView.create({ data: { jobId: job.id } }).catch(() => null);
  return NextResponse.json({ success: true, data: job });
}
