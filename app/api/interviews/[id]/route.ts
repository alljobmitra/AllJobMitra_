import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      status: z.enum(["ACCEPTED", "DECLINED", "RESCHEDULED", "COMPLETED", "CANCELLED"]).optional(),
      scheduledAt: z.string().datetime().optional(),
      meetingUrl: z.string().url().optional().or(z.literal("")),
      location: z.string().trim().max(300).optional(),
      instructions: z.string().trim().max(2000).optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid interview update" }, { status: 400 });
  const { id } = await params;
  const interview = await prisma.interview.findUnique({
    where: { id },
    include: { application: { include: { job: true } } },
  });
  if (!interview) return NextResponse.json({ success: false, message: "Interview not found" }, { status: 404 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, companyId: interview.application.job.companyId ?? undefined },
  });
  const applicant = interview.application.applicantId === session.user.id;
  if (!membership && !applicant) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const data: {
    status?: typeof parsed.data.status;
    scheduledAt?: Date;
    meetingUrl?: string | null;
    location?: string;
    instructions?: string;
  } = {};
  if (parsed.data.status) data.status = parsed.data.status;
  if (parsed.data.scheduledAt) data.scheduledAt = new Date(parsed.data.scheduledAt);
  if (parsed.data.meetingUrl !== undefined) data.meetingUrl = parsed.data.meetingUrl || null;
  if (parsed.data.location !== undefined) data.location = parsed.data.location;
  if (parsed.data.instructions !== undefined) data.instructions = parsed.data.instructions;
  await prisma.interview.update({ where: { id }, data });
  return NextResponse.json({ success: true, message: "Interview updated", data: {} });
}
