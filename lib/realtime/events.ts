import { z } from "zod";

export const realtimeEventSchema = z.object({
  eventType: z.enum([
    "BOOKING_CREATED",
    "BOOKING_ACCEPTED",
    "BOOKING_REJECTED",
    "BOOKING_CONFIRMED",
    "PROFESSIONAL_ON_THE_WAY",
    "PROFESSIONAL_ARRIVED",
    "SERVICE_STARTED",
    "SERVICE_COMPLETED",
    "BOOKING_CANCELLED",
    "LOCATION_UPDATED",
    "WORKER_AVAILABLE",
    "WORKER_UNAVAILABLE",
    "MESSAGE_SENT",
    "MESSAGE_READ",
    "TYPING_STARTED",
    "TYPING_STOPPED",
    "JOB_APPLICATION_RECEIVED",
    "JOB_APPLICATION_UPDATED",
    "INTERVIEW_SCHEDULED",
    "NOTIFICATION_CREATED",
  ]),
  entityType: z.string().min(1).max(50),
  entityId: z.string().min(1).max(100),
  recipientId: z.string().min(1).max(100),
  payload: z.record(z.string(), z.unknown()).optional().default({}),
  schemaVersion: z.number().int().positive().default(1),
});

export type RealtimeEventInput = z.infer<typeof realtimeEventSchema>;
