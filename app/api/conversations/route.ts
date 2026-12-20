import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId: session.user.id } } },
    include: {
      participants: { include: { user: { select: { id: true, name: true, image: true } } } },
      messages: { orderBy: { sentAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { conversations } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      participantId: z.string().min(1),
      type: z.enum([
        "CUSTOMER_WORKER",
        "CUSTOMER_BUSINESS",
        "WORKER_BUSINESS",
        "JOB_SEEKER_EMPLOYER",
        "JOB_SEEKER_RECRUITER",
        "EMPLOYER_RECRUITER",
      ]),
      bookingId: z.string().optional(),
      applicationId: z.string().optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid conversation" }, { status: 400 });
  if (parsed.data.participantId === session.user.id)
    return NextResponse.json(
      { success: false, message: "Cannot create a conversation with yourself" },
      { status: 400 },
    );

  let authorized = false;
  if (parsed.data.bookingId) {
    const booking = await prisma.booking.findUnique({
      where: { id: parsed.data.bookingId },
      include: { workerProfile: true },
    });
    if (booking && (booking.customerId === session.user.id || booking.workerProfile.userId === session.user.id))
      authorized = true;
  }
  if (parsed.data.applicationId) {
    const application = await prisma.jobApplication.findUnique({
      where: { id: parsed.data.applicationId },
      include: { job: true },
    });
    if (application && application.applicantId === session.user.id) authorized = true;
    if (application?.job.companyId) {
      const member = await prisma.companyMember.findFirst({
        where: { companyId: application.job.companyId, userId: session.user.id },
      });
      if (member) authorized = true;
    }
  }
  if (!parsed.data.bookingId && !parsed.data.applicationId) authorized = false;
  if (!authorized)
    return NextResponse.json(
      { success: false, message: "You are not authorized to start this conversation" },
      { status: 403 },
    );

  const conversation = await prisma.conversation.create({
    data: {
      type: parsed.data.type,
      bookingId: parsed.data.bookingId,
      applicationId: parsed.data.applicationId,
      participants: { create: [{ userId: session.user.id }, { userId: parsed.data.participantId }] },
    },
  });
  return NextResponse.json(
    { success: true, message: "Conversation created", data: { id: conversation.id } },
    { status: 201 },
  );
}
