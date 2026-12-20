import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { hashPassword, hashToken } from "@/lib/auth/security";

export async function POST(request: NextRequest) {
  const parsed = resetPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid password reset request", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );

  const tokenHash = hashToken(parsed.data.token);
  const reset = await prisma.passwordResetToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!reset || reset.usedAt || reset.expiresAt <= new Date())
    return NextResponse.json({ success: false, message: "Reset link is invalid or expired" }, { status: 410 });

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: reset.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetToken.updateMany({
      where: { userId: reset.userId, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.session.deleteMany({ where: { userId: reset.userId } }),
    prisma.securityAuditEvent.create({ data: { userId: reset.userId, action: "PASSWORD_RESET" } }),
  ]);

  return NextResponse.json({ success: true, message: "Password reset successfully", data: {} });
}
