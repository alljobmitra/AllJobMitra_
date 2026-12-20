import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const profileSchema = z.object({
  headline: z.string().trim().max(150).optional(),
  professionalSummary: z.string().trim().max(5000).optional(),
  currentJobTitle: z.string().trim().max(150).optional(),
  experience: z.coerce.number().int().min(0).max(60).optional(),
  skills: z.array(z.string().trim().min(1).max(50)).max(100).optional(),
  languages: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
  expectedSalary: z.coerce.number().positive().optional(),
  preferredLocations: z.array(z.string().trim().min(1).max(100)).max(50).optional(),
  profileVisibility: z.enum(["PRIVATE", "EMPLOYERS", "PUBLIC"]).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const profile = await prisma.jobSeekerProfile.findUnique({ where: { userId: session.user.id } });
  return NextResponse.json({ success: true, data: profile });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("JOB_SEEKER"))
    return NextResponse.json({ success: false, message: "Job seeker role required" }, { status: 403 });
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid profile data", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const data = parsed.data;
  const completionFields = [
    data.headline,
    data.professionalSummary,
    data.currentJobTitle,
    data.experience,
    data.skills?.length,
    data.languages?.length,
    data.expectedSalary,
    data.preferredLocations?.length,
    data.city,
  ];
  const profileCompletion = Math.round(
    (completionFields.filter((value) => value !== undefined && value !== null && value !== "").length /
      completionFields.length) *
      100,
  );
  await prisma.jobSeekerProfile.upsert({
    where: { userId: session.user.id },
    update: { ...data, profileCompletion },
    create: { userId: session.user.id, ...data, profileCompletion },
  });
  return NextResponse.json({ success: true, message: "Profile updated", data: { profileCompletion } });
}
