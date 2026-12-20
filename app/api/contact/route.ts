import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  category: z.enum(["customer", "worker", "employer", "verification", "job_application", "payment", "dispute", "other"]),
  subject: z.string().trim().min(4).max(150),
  message: z.string().trim().min(15).max(4000),
  website: z.string().max(0).optional(),
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return entities[character] ?? character;
  });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== request.headers.get("host"))) {
    return NextResponse.json({ success: false, message: "Request origin was not accepted." }, { status: 403 });
  }

  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = consumeRateLimit(`contact:${clientIp}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ success: false, message: "Too many messages were submitted. Please try again later." }, {
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSeconds ?? 900) },
    });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: "Please check the required fields and try again." }, { status: 400 });
  }
  const { name, email, category, subject, message } = parsed.data;
  const session = await auth();

  if (session?.user?.id && process.env.DATABASE_URL) {
    const reference = `SUP-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const ticket = await prisma.supportTicket.create({
      data: {
        reference,
        requesterId: session.user.id,
        category,
        subject,
        messages: { create: { authorId: session.user.id, body: `${message}\n\nContact email: ${email}\nContact name: ${name}` } },
      },
      select: { reference: true },
    });
    return NextResponse.json({ success: true, reference: ticket.reference }, { status: 201 });
  }

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.SUPPORT_EMAIL) {
    return NextResponse.json(
      { success: false, message: "Guest contact delivery is not configured. Please sign in to create a support ticket, or contact the site administrator." },
      { status: 503 },
    );
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: process.env.SUPPORT_EMAIL,
    replyTo: email,
    subject: `[AllJobMitra ${category}] ${subject}`,
    html: `<h2>${escapeHtml(subject)}</h2><p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p><p><strong>Category:</strong> ${escapeHtml(category)}</p><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
  });
  if (result.error) {
    return NextResponse.json({ success: false, message: "The support inbox could not accept your message. Please try again later." }, { status: 502 });
  }
  return NextResponse.json({ success: true, message: "Your message was sent to the support team." }, { status: 201 });
}
