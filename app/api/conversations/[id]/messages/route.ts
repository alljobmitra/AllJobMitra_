import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { publishOutboxEvent } from "@/lib/realtime/pusher";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const participant = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId: id, userId: session.user.id } },
  });
  if (!participant) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const page = Math.min(Math.max(Number(request.nextUrl.searchParams.get("page") ?? 1), 1), 1000);
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 30), 1), 100);
  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where: { conversationId: id, deletedAt: null },
      include: { sender: { select: { id: true, name: true, image: true } }, attachments: true },
      orderBy: { sentAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.message.count({ where: { conversationId: id, deletedAt: null } }),
  ]);
  await prisma.conversationParticipant.update({
    where: { conversationId_userId: { conversationId: id, userId: session.user.id } },
    data: { lastReadAt: new Date() },
  });
  return NextResponse.json({
    success: true,
    data: { messages: messages.reverse(), pagination: { page, limit, total } },
  });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      body: z.string().trim().min(1).max(5000),
      attachments: z
        .array(
          z.object({
            fileUrl: z.string().url(),
            fileType: z.string().min(1).max(100),
            fileSize: z
              .number()
              .int()
              .min(1)
              .max(10 * 1024 * 1024),
          }),
        )
        .max(5)
        .optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid message", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const { id } = await params;
  const participant = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId: id, userId: session.user.id } },
  });
  if (!participant) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const participants = await prisma.conversationParticipant.findMany({
    where: { conversationId: id, userId: { not: session.user.id } },
    select: { userId: true },
  });
  const message = await prisma.$transaction(async (tx) => {
    const created = await tx.message.create({
      data: {
        conversationId: id,
        senderId: session.user.id,
        body: parsed.data.body,
        attachments: parsed.data.attachments ? { create: parsed.data.attachments } : undefined,
      },
    });
    await tx.conversation.update({ where: { id }, data: { updatedAt: new Date() } });
    for (const recipient of participants)
      await tx.notification.create({
        data: {
          userId: recipient.userId,
          type: "NEW_BOOKING_REQUEST",
          title: "New message",
          body: "You received a new marketplace message.",
          link: `/messages/${id}`,
        },
      });
    return created;
  });
  await Promise.all(
    participants.map((recipient) =>
      publishOutboxEvent({
        eventType: "MESSAGE_SENT",
        recipientId: recipient.userId,
        actorId: session.user.id,
        entityType: "MESSAGE",
        entityId: message.id,
        payload: { conversationId: id },
      }),
    ),
  );
  return NextResponse.json({ success: true, message: "Message sent", data: { id: message.id } }, { status: 201 });
}
