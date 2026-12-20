import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { getPusher } from "@/lib/realtime/pusher";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({ socket_id: z.string().min(1), channel_name: z.string().startsWith("private-user-") })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid realtime auth request" }, { status: 400 });
  if (parsed.data.channel_name !== `private-user-${session.user.id}`)
    return NextResponse.json({ success: false, message: "Forbidden realtime channel" }, { status: 403 });
  const pusher = getPusher();
  if (!pusher)
    return NextResponse.json({ success: false, message: "Realtime provider is not configured" }, { status: 503 });
  return NextResponse.json(pusher.authenticate(parsed.data.socket_id, parsed.data.channel_name));
}
