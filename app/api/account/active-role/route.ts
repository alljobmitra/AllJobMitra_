import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      role: z.enum(["CUSTOMER", "WORKER", "JOB_SEEKER", "EMPLOYER", "RECRUITER", "BUSINESS", "ADMIN", "SUPER_ADMIN"]),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid role" }, { status: 400 });
  if (!session.user.roles.includes(parsed.data.role))
    return NextResponse.json({ success: false, message: "Role is not assigned to this account" }, { status: 403 });
  await prisma.$transaction([
    prisma.user.update({ where: { id: session.user.id }, data: { activeRole: parsed.data.role } }),
    prisma.dashboardPreference.upsert({
      where: { userId: session.user.id },
      update: { activeRole: parsed.data.role },
      create: { userId: session.user.id, activeRole: parsed.data.role },
    }),
  ]);
  return NextResponse.json({ success: true, message: "Active role changed", data: { activeRole: parsed.data.role } });
}
