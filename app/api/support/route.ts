import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, error: { message: "Authentication required" } }, { status: 401 });
  const body = await request.json();
  if (!body.category || !body.subject) return NextResponse.json({ success: false, error: { message: "category and subject are required" } }, { status: 400 });
  const reference = `SUP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const ticket = await prisma.supportTicket.create({ data: { reference, requesterId: session.user.id, category: body.category, subject: body.subject, priority: body.priority ?? "NORMAL", messages: body.message ? { create: { authorId: session.user.id, body: body.message } } : undefined } });
  return NextResponse.json({ success: true, data: ticket }, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, error: { message: "Authentication required" } }, { status: 401 });
  const tickets = await prisma.supportTicket.findMany({ where: { requesterId: session.user.id }, include: { messages: { orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ success: true, data: tickets });
}
