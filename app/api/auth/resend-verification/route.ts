import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createOtp, hashToken } from "@/lib/auth/security";
import { sendEmail, smtpIsConfigured } from "@/lib/auth/email";

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const email = typeof json?.email === "string" ? json.email.trim().toLowerCase() : "";
  if (!email) return NextResponse.json({ success: false, message: "Please provide an email address" }, { status: 400 });

  const user = await prisma.user.findUnique({
    where: { normalizedEmail: email },
    include: { verificationOtp: { where: { consumedAt: null }, orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!user)
    return NextResponse.json({ success: true, message: "If the account exists, a verification code has been sent" });

  const latest = user.verificationOtp[0];
  if (latest && latest.resendAt > new Date())
    return NextResponse.json(
      { success: false, message: "Please wait before requesting another code" },
      { status: 429 },
    );

  const otp = createOtp();
  await prisma.emailVerificationOtp.updateMany({
    where: { userId: user.id, consumedAt: null },
    data: { consumedAt: new Date() },
  });
  await prisma.emailVerificationOtp.create({
    data: {
      userId: user.id,
      otpHash: hashToken(otp),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      resendAt: new Date(Date.now() + 60 * 1000),
    },
  });

  if (!smtpIsConfigured())
    return NextResponse.json({ success: false, message: "Email delivery is not configured" }, { status: 503 });
  await sendEmail({
    to: email,
    subject: "New AllJobMitra verification code",
    text: "Your new verification code expires in 5 minutes.",
    html: `<p>Your AllJobMitra verification code is <strong>${otp}</strong>.</p>`,
  });
  return NextResponse.json({ success: true, message: "If the account exists, a verification code has been sent" });
}
