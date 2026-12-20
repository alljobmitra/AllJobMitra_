import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const interviews = await prisma.interview.findMany({
    where: {
      OR: [
        { application: { applicantId: session.user.id } },
        { application: { job: { company: { members: { some: { userId: session.user.id } } } } } },
      ],
    },
    include: {
      application: {
        include: {
          job: { select: { id: true, title: true, company: { select: { name: true } } } },
          applicant: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { scheduledAt: "asc" },
  });
  return NextResponse.json({ success: true, data: { interviews } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      applicationId: z.string().min(1),
      scheduledAt: z.string().datetime(),
      duration: z.coerce.number().int().min(15).max(480).default(60),
      interviewType: z.enum(["ONLINE", "IN_PERSON", "PHONE"]),
      meetingUrl: z.string().url().optional().or(z.literal("")),
      location: z.string().trim().max(300).optional(),
      instructions: z.string().trim().max(2000).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid interview details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  if (new Date(parsed.data.scheduledAt) <= new Date())
    return NextResponse.json({ success: false, message: "Interview must be scheduled in the future" }, { status: 400 });
  const application = await prisma.jobApplication.findUnique({
    where: { id: parsed.data.applicationId },
    include: { job: true },
  });
  if (!application) return NextResponse.json({ success: false, message: "Application not found" }, { status: 404 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, companyId: application.job.companyId ?? undefined },
  });
  if (!membership) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const interview = await prisma.$transaction(async (tx) => {
    const created = await tx.interview.create({
      data: {
        applicationId: application.id,
        scheduledAt: new Date(parsed.data.scheduledAt),
        duration: parsed.data.duration,
        interviewType: parsed.data.interviewType,
        meetingUrl: parsed.data.meetingUrl || null,
        location: parsed.data.location,
        instructions: parsed.data.instructions,
      },
    });
    await tx.jobApplication.update({ where: { id: application.id }, data: { status: "INTERVIEW_SCHEDULED" } });
    await tx.applicationStatusHistory.create({
      data: {
        applicationId: application.id,
        previousStatus: application.status,
        newStatus: "INTERVIEW_SCHEDULED",
        changedBy: session.user.id,
        note: "Interview scheduled",
      },
    });
    await tx.notification.create({
      data: {
        userId: application.applicantId,
        type: "INTERVIEW_SCHEDULED",
        title: "Interview scheduled",
        body: `An interview was scheduled for ${application.job.title}.`,
        link: `/job-seeker/interviews`,
      },
    });
    return created;
  });
  return NextResponse.json(
    { success: true, message: "Interview scheduled", data: { id: interview.id, status: interview.status } },
    { status: 201 },
  );
}
