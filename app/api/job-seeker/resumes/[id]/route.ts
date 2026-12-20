import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const resume = await prisma.resume.findFirst({ where: { id, userId: session.user.id } });
  if (!resume) return NextResponse.json({ success: false, message: "Resume not found" }, { status: 404 });
  await prisma.resume.delete({ where: { id } });
  return NextResponse.json({ success: true, message: "Resume deleted", data: {} });
}
