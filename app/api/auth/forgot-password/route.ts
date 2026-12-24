import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { createSecureToken, hashToken } from "@/lib/auth/security";
import { emailIsConfigured, sendEmail } from "@/lib/auth/email";
import { getConfiguredEmailProvider } from "@/lib/auth/providers";
import { consumeRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = consumeRateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ success: true, message: "If the account exists, a reset link has been sent" }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds ?? 900) } });
  const parsed = forgotPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: true, message: "If the account exists, a reset link has been sent" });
  const email = parsed.data.email;
  const user = await prisma.user.findUnique({ where: { normalizedEmail: email } });

  if (user && emailIsConfigured()) {
    const token = createSecureToken();
    const reset = await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
    });

    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      await sendEmail({
        to: email,
        subject: "Reset your AllJobMitra password",
        text: `Reset your password: ${baseUrl}/reset-password?token=${token}`,
        html: `<p>Reset your AllJobMitra password.</p><p><a href="${baseUrl}/reset-password?token=${token}">Reset password</a></p><p>This link expires in 30 minutes.</p>`,
      });
      await prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null, id: { not: reset.id } },
        data: { usedAt: new Date() },
      });
    } catch (error) {
      await prisma.passwordResetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } });
      console.error("Password reset email failed", {
        provider: getConfiguredEmailProvider(),
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
    }
  }

  return NextResponse.json({ success: true, message: "If the account exists, a reset link has been sent" });
}
