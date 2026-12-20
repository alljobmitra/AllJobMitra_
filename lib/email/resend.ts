import { Resend } from "resend";
import { prisma } from "@/lib/db/prisma";

export function resendConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendTemplatedEmail(options: {
  recipient: string;
  template: string;
  subject: string;
  html: string;
}) {
  if (!process.env.DATABASE_URL) return { sent: false, reason: "DATABASE_NOT_CONFIGURED" };
  const log = await prisma.emailDeliveryLog.create({
    data: { recipient: options.recipient, template: options.template, status: "QUEUED" },
  });
  if (!resendConfigured()) return { sent: false, reason: "EMAIL_NOT_CONFIGURED", logId: log.id };
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const result = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: options.recipient,
      subject: options.subject,
      html: options.html,
    });
    await prisma.emailDeliveryLog.update({
      where: { id: log.id },
      data: { status: "SENT", providerId: result.data?.id },
    });
    return { sent: true, logId: log.id, providerId: result.data?.id };
  } catch (error) {
    await prisma.emailDeliveryLog.update({
      where: { id: log.id },
      data: { status: "FAILED", error: error instanceof Error ? error.message : "Email send failed" },
    });
    return { sent: false, reason: "EMAIL_SEND_FAILED", logId: log.id };
  }
}
