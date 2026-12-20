import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, error: { message: "Authentication required" } }, { status: 401 });
  const body = await request.json();
  if (!body.category || !body.title || !body.description) return NextResponse.json({ success: false, error: { message: "category, title and description are required" } }, { status: 400 });
  const reference = `DSP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const dispute = await prisma.dispute.create({ data: { reference, complainantId: session.user.id, respondentId: body.respondentId, bookingId: body.bookingId, transactionRef: body.transactionRef, category: body.category, title: body.title, description: body.description } });
  return NextResponse.json({ success: true, data: dispute }, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, error: { message: "Authentication required" } }, { status: 401 });
  const disputes = await prisma.dispute.findMany({ where: { OR: [{ complainantId: session.user.id }, { respondentId: session.user.id }] }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ success: true, data: disputes });
}
