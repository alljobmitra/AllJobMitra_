import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const applications = await prisma.jobApplication.findMany({
    where: { applicantId: session.user.id },
    include: {
      job: {
        include: {
          company: { select: { name: true, logoUrl: true, verificationStatus: true } },
          category: { select: { name: true } },
        },
      },
      history: { orderBy: { createdAt: "asc" } },
      interviews: { orderBy: { scheduledAt: "asc" } },
    },
    orderBy: { appliedAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { applications } });
}
