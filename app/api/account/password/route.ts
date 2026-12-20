import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { updatePasswordSchema } from "@/lib/validations/auth";
import { hashPassword, verifyPassword } from "@/lib/auth/security";

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = updatePasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid password details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );

  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { passwordHash: true } });
  if (!user?.passwordHash || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash)))
    return NextResponse.json({ success: false, message: "Current password is incorrect" }, { status: 400 });

  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: { passwordHash: await hashPassword(parsed.data.newPassword) },
    }),
    prisma.session.deleteMany({ where: { userId: session.user.id } }),
    prisma.securityAuditEvent.create({ data: { userId: session.user.id, action: "PASSWORD_CHANGED" } }),
  ]);
  return NextResponse.json({ success: true, message: "Password changed successfully", data: {} });
}
