import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const preference = await prisma.notificationPreference.findUnique({ where: { userId: session.user.id } });
  return NextResponse.json({
    success: true,
    data: {
      preferences: preference || {
        bookingAlerts: true,
        messageAlerts: true,
        jobAlerts: true,
        interviewAlerts: true,
        emailAlerts: true,
        pushAlerts: true,
      },
    },
  });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      bookingAlerts: z.boolean().optional(),
      messageAlerts: z.boolean().optional(),
      jobAlerts: z.boolean().optional(),
      interviewAlerts: z.boolean().optional(),
      emailAlerts: z.boolean().optional(),
      pushAlerts: z.boolean().optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid notification preferences" }, { status: 400 });
  const preferences = await prisma.notificationPreference.upsert({
    where: { userId: session.user.id },
    update: parsed.data,
    create: { userId: session.user.id, ...parsed.data },
  });
  return NextResponse.json({ success: true, message: "Notification preferences updated", data: { preferences } });
}
