import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { realtimeEventSchema } from "@/lib/realtime/events";
import { publishOutboxEvent } from "@/lib/realtime/pusher";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = realtimeEventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid realtime event", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const result = await publishOutboxEvent({
    eventType: parsed.data.eventType,
    recipientId: parsed.data.recipientId,
    actorId: session.user.id,
    entityType: parsed.data.entityType,
    entityId: parsed.data.entityId,
    payload: parsed.data.payload,
  });
  return NextResponse.json({
    success: true,
    message: result.delivered ? "Realtime event delivered" : "Realtime event queued",
    data: result,
  });
}
