import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("JOB_SEEKER"))
    return NextResponse.json({ success: false, message: "A job seeker account is required to apply" }, { status: 403 });
  const parsed = z
    .object({
      resumeId: z.string().optional(),
      coverLetter: z.string().trim().max(5000).optional(),
      expectedSalary: z.coerce.number().positive().optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid application" }, { status: 400 });
  const { id } = await params;
  const job = await prisma.job.findFirst({
    where: {
      AND: [
        { OR: [{ id }, { slug: id }] },
        { status: "PUBLISHED" },
        { OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: new Date() } }] },
      ],
    },
  });
  if (!job) return NextResponse.json({ success: false, message: "Job is not available" }, { status: 404 });
  if (parsed.data.resumeId) {
    const resume = await prisma.resume.findFirst({ where: { id: parsed.data.resumeId, userId: session.user.id } });
    if (!resume) return NextResponse.json({ success: false, message: "Resume not found" }, { status: 404 });
  }
  const existing = await prisma.jobApplication.findUnique({
    where: { jobId_applicantId: { jobId: job.id, applicantId: session.user.id } },
  });
  if (existing)
    return NextResponse.json({ success: false, message: "You have already applied to this job" }, { status: 409 });
  const applicationRef = `AJM-JOB-${new Date().getUTCFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
  const application = await prisma.$transaction(async (tx) => {
    const created = await tx.jobApplication.create({
      data: {
        jobId: job.id,
        applicantId: session.user.id,
        resumeId: parsed.data.resumeId,
        coverLetter: parsed.data.coverLetter,
        expectedSalary: parsed.data.expectedSalary,
        applicationRef,
      },
    });
    await tx.applicationStatusHistory.create({
      data: {
        applicationId: created.id,
        previousStatus: null,
        newStatus: "APPLIED",
        changedBy: session.user.id,
        note: "Application submitted",
      },
    });
    const employer = await tx.employerProfile.findUnique({ where: { id: job.employerId }, select: { userId: true } });
    if (employer)
      await tx.notification.create({
        data: {
          userId: employer.userId,
          type: "APPLICATION_SUBMITTED",
          title: "New job application",
          body: `A candidate applied to ${job.title}.`,
          link: `/employer/applicants/${created.id}`,
        },
      });
    return created;
  });
  return NextResponse.json(
    {
      success: true,
      message: "Application submitted",
      data: { id: application.id, applicationRef: application.applicationRef, status: application.status },
    },
    { status: 201 },
  );
}
