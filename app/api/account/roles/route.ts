import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import type { RoleName } from "@prisma/client";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { roles: { include: { role: true } } },
  });
  if (!user) return NextResponse.json({ success: false, message: "Account not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: { roles: user.roles.map((entry) => entry.role.name) } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({ role: z.enum(["CUSTOMER", "WORKER", "JOB_SEEKER", "EMPLOYER", "BUSINESS"]) })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid role selection" }, { status: 400 });

  const roleName = parsed.data.role as RoleName;
  await prisma.$transaction(async (tx) => {
    const role = await tx.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName, description: `${roleName} marketplace role` },
    });
    await tx.userRole.upsert({
      where: { userId_roleId: { userId: session.user.id, roleId: role.id } },
      update: {},
      create: { userId: session.user.id, roleId: role.id },
    });
    if (roleName === "CUSTOMER")
      await tx.customerProfile.upsert({
        where: { userId: session.user.id },
        update: {},
        create: { userId: session.user.id },
      });
    if (roleName === "WORKER")
      await tx.workerProfile.upsert({
        where: { userId: session.user.id },
        update: {},
        create: { userId: session.user.id },
      });
    if (roleName === "JOB_SEEKER")
      await tx.jobSeekerProfile.upsert({
        where: { userId: session.user.id },
        update: {},
        create: { userId: session.user.id },
      });
    if (roleName === "EMPLOYER")
      await tx.employerProfile.upsert({
        where: { userId: session.user.id },
        update: {},
        create: { userId: session.user.id },
      });
  });
  return NextResponse.json({ success: true, message: "Role activated", data: { role: roleName } });
}
