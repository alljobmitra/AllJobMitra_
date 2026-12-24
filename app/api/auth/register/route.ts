import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/lib/validations/auth";
import { prisma } from "@/lib/db/prisma";
import { createOtp, hashPassword, hashToken, normalizeEmail } from "@/lib/auth/security";
import { emailIsConfigured, sendEmail } from "@/lib/auth/email";
import { getConfiguredEmailProvider } from "@/lib/auth/providers";
import type { RoleName } from "@prisma/client";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getDatabaseErrorCode, isDatabaseUnavailableError } from "@/lib/db/errors";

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
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { normalizedEmail },
          { email: { equals: normalizedEmail, mode: "insensitive" } },
          { phone: data.phone },
        ],
      },
      select: { normalizedEmail: true, email: true, phone: true },
    });
    if (existing)
      return NextResponse.json(
        {
          success: false,
          message:
            existing.normalizedEmail === normalizedEmail || existing.email?.toLowerCase() === normalizedEmail
              ? "An account with this email already exists"
              : "An account with this phone number already exists",
        },
        { status: 409 },
      );

    const passwordHash = await hashPassword(data.password);
    const otp = createOtp();

    await prisma.$transaction(async (tx) => {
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
    });

    let emailStatus: "sent" | "not_configured" | "failed" = "not_configured";
    if (emailIsConfigured()) {
      try {
        await sendEmail({
          to: normalizedEmail,
          subject: "Verify your AllJobMitra email",
          text: `Your verification code expires in 5 minutes.`,
          html: `<p>Your AllJobMitra verification code is <strong>${otp}</strong>.</p><p>This code expires in 5 minutes.</p>`,
        });
        emailStatus = "sent";
      } catch (error) {
        emailStatus = "failed";
        console.error("Registration verification email failed", {
          provider: getConfiguredEmailProvider(),
          errorName: error instanceof Error ? error.name : "UnknownError",
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully",
        data: { emailStatus },
      },
      { status: 201 },
    );
  } catch (error) {
    const errorCode = getDatabaseErrorCode(error);
    console.error("Registration failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorCode,
    });
    if (errorCode === "P2002") {
      const target = error && typeof error === "object" && "meta" in error ? error.meta : undefined;
      const targetText = target && typeof target === "object" && "target" in target ? target.target : undefined;
      const duplicatePhone =
        (typeof targetText === "string" && targetText.toLowerCase().includes("phone")) ||
        (Array.isArray(targetText) && targetText.some((field) => typeof field === "string" && field.includes("phone")));
      return NextResponse.json(
        {
          success: false,
          message: duplicatePhone
            ? "An account with this phone number already exists"
            : "An account with this email already exists",
        },
        { status: 409 },
      );
    }
    if (errorCode === "P2021" || errorCode === "P2022") {
      return NextResponse.json(
        { success: false, message: "Account setup is incomplete. Please contact support." },
        { status: 503 },
      );
    }
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, message: "We cannot reach the account service right now. No account was created. Please try again shortly." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { success: false, message: "The account service is temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }
}
