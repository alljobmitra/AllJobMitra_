import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const resumes = await prisma.resume.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({
    success: true,
    data: {
      resumes: resumes.map((resume) => ({
        id: resume.id,
        title: resume.title,
        fileType: resume.fileType,
        fileSize: resume.fileSize,
        isPrimary: resume.isPrimary,
        createdAt: resume.createdAt,
        updatedAt: resume.updatedAt,
      })),
    },
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z
    .object({
      title: z.string().trim().min(2).max(150),
      fileUrl: z.string().url(),
      fileType: z.enum([
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ]),
      fileSize: z.coerce
        .number()
        .int()
        .min(1)
        .max(10 * 1024 * 1024),
      isPrimary: z.boolean().default(false),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid resume metadata", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  if (!process.env.RESUME_STORAGE_BUCKET && !process.env.RESUME_STORAGE_PROVIDER)
    return NextResponse.json({ success: false, message: "Resume storage is not configured" }, { status: 503 });
  if (parsed.data.isPrimary)
    await prisma.resume.updateMany({ where: { userId: session.user.id }, data: { isPrimary: false } });
  const resume = await prisma.resume.create({
    data: {
      userId: session.user.id,
      title: parsed.data.title,
      fileUrl: parsed.data.fileUrl,
      fileType: parsed.data.fileType,
      fileSize: parsed.data.fileSize,
      isPrimary: parsed.data.isPrimary,
    },
  });
  return NextResponse.json({ success: true, message: "Resume added", data: { id: resume.id } }, { status: 201 });
}
