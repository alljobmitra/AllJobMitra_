import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const allowed = {
  APPLIED: ["VIEWED", "SHORTLISTED", "REJECTED", "ON_HOLD"],
  VIEWED: ["SHORTLISTED", "REJECTED", "ON_HOLD"],
  SHORTLISTED: ["INTERVIEW_SCHEDULED", "REJECTED", "ON_HOLD", "SELECTED"],
  INTERVIEW_SCHEDULED: ["INTERVIEWED", "REJECTED", "ON_HOLD", "WITHDRAWN"],
  INTERVIEWED: ["SELECTED", "REJECTED", "ON_HOLD"],
  SELECTED: [],
  REJECTED: [],
  WITHDRAWN: [],
  ON_HOLD: ["VIEWED", "SHORTLISTED", "REJECTED"],
} as const;

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      status: z.enum([
        "APPLIED",
        "VIEWED",
        "SHORTLISTED",
        "INTERVIEW_SCHEDULED",
        "INTERVIEWED",
        "SELECTED",
        "REJECTED",
        "WITHDRAWN",
        "ON_HOLD",
      ]),
      note: z.string().trim().max(1000).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid application status" }, { status: 400 });
  const { id } = await params;
  const application = await prisma.jobApplication.findUnique({ where: { id }, include: { job: true } });
  if (!application) return NextResponse.json({ success: false, message: "Application not found" }, { status: 404 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, companyId: application.job.companyId ?? undefined },
  });
  const applicantAction = parsed.data.status === "WITHDRAWN" && application.applicantId === session.user.id;
  if (!membership && !applicantAction)
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  if (!allowed[application.status].includes(parsed.data.status as never))
    return NextResponse.json({ success: false, message: "Invalid status transition" }, { status: 409 });
  await prisma.$transaction([
    prisma.jobApplication.update({ where: { id }, data: { status: parsed.data.status } }),
    prisma.applicationStatusHistory.create({
      data: {
        applicationId: id,
        previousStatus: application.status,
        newStatus: parsed.data.status,
        changedBy: session.user.id,
        note: parsed.data.note,
      },
    }),
    prisma.notification.create({
      data: {
        userId: application.applicantId,
        type:
          parsed.data.status === "SHORTLISTED"
            ? "APPLICATION_SHORTLISTED"
            : parsed.data.status === "SELECTED"
              ? "CANDIDATE_SELECTED"
              : parsed.data.status === "REJECTED"
                ? "APPLICATION_REJECTED"
                : "APPLICATION_VIEWED",
        title: `Application ${parsed.data.status.toLowerCase().replaceAll("_", " ")}`,
        body: `Your application status changed to ${parsed.data.status}.`,
        link: `/job-seeker/applications`,
      },
    }),
  ]);
  return NextResponse.json({
    success: true,
    message: "Application status updated",
    data: { status: parsed.data.status },
  });
}
