import Pusher from "pusher";
import { prisma } from "@/lib/db/prisma";

export function pusherConfigured() {
  return Boolean(
    process.env.PUSHER_APP_ID && process.env.PUSHER_KEY && process.env.PUSHER_SECRET && process.env.PUSHER_CLUSTER,
  );
}

export function getPusher() {
  if (!pusherConfigured()) return null;
  return new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.PUSHER_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.PUSHER_CLUSTER!,
    useTLS: true,
  });
}

export async function publishOutboxEvent(input: {
  eventType: string;
  recipientId: string;
  payload: Record<string, unknown>;
  entityType: string;
  entityId: string;
  actorId?: string;
}) {
  const outboxPayload = JSON.parse(
    JSON.stringify({
      ...input.payload,
      entityType: input.entityType,
      entityId: input.entityId,
      actorId: input.actorId,
      schemaVersion: 1,
    }),
  );
  const eventPayload = JSON.parse(JSON.stringify(input.payload));
  const event = await prisma.outboxEvent.create({
    data: {
      eventType: input.eventType,
      recipientId: input.recipientId,
      payload: outboxPayload,
    },
  });
  await prisma.realtimeEvent.create({
    data: {
      eventType: input.eventType,
      actorId: input.actorId,
      entityType: input.entityType,
      entityId: input.entityId,
      recipientId: input.recipientId,
      payload: eventPayload,
    },
  });

  const pusher = getPusher();
  if (!pusher) return { eventId: event.id, delivered: false, reason: "REALTIME_NOT_CONFIGURED" };
  await pusher.trigger(`private-user-${input.recipientId}`, input.eventType, {
    eventId: event.id,
    entityType: input.entityType,
    entityId: input.entityId,
    payload: input.payload,
    timestamp: new Date().toISOString(),
    schemaVersion: 1,
  });
  await prisma.outboxEvent.update({
    where: { id: event.id },
    data: { status: "DELIVERED", deliveredAt: new Date(), attempts: { increment: 1 } },
  });
  return { eventId: event.id, delivered: true };
}
