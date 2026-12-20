import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/lib/validations/auth";
import { prisma } from "@/lib/db/prisma";
import { createOtp, hashPassword, hashToken, normalizeEmail } from "@/lib/auth/security";
import { sendEmail, smtpIsConfigured } from "@/lib/auth/email";
import type { RoleName } from "@prisma/client";
import { consumeRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = consumeRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ success: false, message: "Too many registration attempts" }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds ?? 900) } });
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        success: false,
        message: "Please correct the registration details",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );

  const data = parsed.data;
  const normalizedEmail = normalizeEmail(data.email);

  try {
    const existing = await prisma.user.findUnique({ where: { normalizedEmail }, select: { id: true } });
    if (existing)
      return NextResponse.json(
        { success: false, message: "An account with this email already exists" },
        { status: 409 },
      );

    const passwordHash = await hashPassword(data.password);
    const otp = createOtp();

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: data.name,
          email: normalizedEmail,
          normalizedEmail,
          phone: data.phone,
          passwordHash,
          accountStatus: "PENDING_VERIFICATION",
        },
      });
      const role = await tx.role.upsert({
        where: { name: data.role as RoleName },
        update: {},
        create: { name: data.role as RoleName, description: `${data.role} marketplace role` },
      });
      await tx.userRole.create({ data: { userId: created.id, roleId: role.id } });
      if (data.role === "CUSTOMER") await tx.customerProfile.create({ data: { userId: created.id } });
      if (data.role === "WORKER") await tx.workerProfile.create({ data: { userId: created.id } });
      if (data.role === "JOB_SEEKER") await tx.jobSeekerProfile.create({ data: { userId: created.id } });
      if (data.role === "EMPLOYER") await tx.employerProfile.create({ data: { userId: created.id } });
      await tx.emailVerificationOtp.create({
        data: {
          userId: created.id,
          otpHash: hashToken(otp),
          expiresAt: new Date(Date.now() + 5 * 60 * 1000),
          resendAt: new Date(Date.now() + 60 * 1000),
        },
      });
      await tx.securityAuditEvent.create({
        data: { userId: created.id, action: "REGISTER", ipAddress: request.headers.get("x-forwarded-for") },
      });
      return created;
    });

    let emailStatus: "sent" | "not_configured" = smtpIsConfigured() ? "sent" : "not_configured";
    if (smtpIsConfigured()) {
      try {
        await sendEmail({
          to: normalizedEmail,
          subject: "Verify your AllJobMitra email",
          text: `Your verification code expires in 5 minutes.`,
          html: `<p>Your AllJobMitra verification code is <strong>${otp}</strong>.</p><p>This code expires in 5 minutes.</p>`,
        });
      } catch {
        emailStatus = "not_configured";
      }
    }

    return NextResponse.json(
      { success: true, message: "Account created successfully", data: { userId: user.id, emailStatus } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration failed", error);
    return NextResponse.json({ success: false, message: "Unable to create account" }, { status: 500 });
  }
}
