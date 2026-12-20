import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { otpSchema } from "@/lib/validations/auth";
import { hashToken } from "@/lib/auth/security";

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = otpSchema.safeParse(json);
  const email = typeof json?.email === "string" ? json.email.trim().toLowerCase() : "";
  if (!parsed.success || !email)
    return NextResponse.json({ success: false, message: "Invalid verification request" }, { status: 400 });

  const user = await prisma.user.findUnique({
    where: { normalizedEmail: email },
    include: { verificationOtp: { where: { consumedAt: null }, orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!user)
    return NextResponse.json({ success: false, message: "Invalid or expired verification code" }, { status: 400 });

  const challenge = user.verificationOtp[0];
  if (!challenge)
    return NextResponse.json({ success: false, message: "No active verification challenge" }, { status: 400 });
  if (challenge.expiresAt <= new Date())
    return NextResponse.json({ success: false, message: "Verification code has expired" }, { status: 410 });
  if (challenge.attempts >= 5)
    return NextResponse.json({ success: false, message: "Maximum verification attempts exceeded" }, { status: 429 });
  if (challenge.otpHash !== hashToken(parsed.data.otp)) {
    await prisma.emailVerificationOtp.update({ where: { id: challenge.id }, data: { attempts: { increment: 1 } } });
    return NextResponse.json({ success: false, message: "Invalid or expired verification code" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { emailVerified: new Date(), accountStatus: "ACTIVE" } }),
    prisma.emailVerificationOtp.update({ where: { id: challenge.id }, data: { consumedAt: new Date() } }),
    prisma.securityAuditEvent.create({
      data: { userId: user.id, action: "EMAIL_VERIFIED", ipAddress: request.headers.get("x-forwarded-for") },
    }),
  ]);

  return NextResponse.json({ success: true, message: "Email verified successfully", data: {} });
}
