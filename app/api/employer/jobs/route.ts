import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const jobSchema = z
  .object({
    title: z.string().trim().min(3).max(180),
    categoryId: z.string().min(1),
    description: z.string().trim().min(20).max(10000),
    responsibilities: z.string().trim().max(5000).optional(),
    requirements: z.string().trim().max(5000).optional(),
    qualifications: z.string().trim().max(5000).optional(),
    skills: z.array(z.string().trim().min(1).max(50)).max(100).default([]),
    employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY", "FREELANCE"]),
    workplaceType: z.enum(["ON_SITE", "REMOTE", "HYBRID"]),
    experienceMin: z.coerce.number().int().min(0).max(60).optional(),
    experienceMax: z.coerce.number().int().min(0).max(60).optional(),
    salaryMin: z.coerce.number().positive().optional(),
    salaryMax: z.coerce.number().positive().optional(),
    salaryCurrency: z.string().trim().length(3).default("INR"),
    openings: z.coerce.number().int().min(1).max(1000).default(1),
    education: z.string().trim().max(150).optional(),
    location: z.string().trim().max(200).optional(),
    city: z.string().trim().max(100).optional(),
    state: z.string().trim().max(100).optional(),
    country: z.string().trim().max(100).optional(),
    applicationDeadline: z.string().datetime().optional(),
  })
  .refine((data) => data.salaryMin === undefined || data.salaryMax === undefined || data.salaryMax >= data.salaryMin, {
    message: "Maximum salary must be at least minimum salary",
    path: ["salaryMax"],
  })
  .refine(
    (data) =>
      data.experienceMin === undefined || data.experienceMax === undefined || data.experienceMax >= data.experienceMin,
    { message: "Maximum experience must be at least minimum experience", path: ["experienceMax"] },
  );

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({ where: { userId: session.user.id } });
  if (!membership) return NextResponse.json({ success: true, data: { jobs: [] } });
  const jobs = await prisma.job.findMany({
    where: { companyId: membership.companyId },
    include: { category: { select: { name: true, slug: true } }, _count: { select: { applications: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, data: { jobs } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, role: { in: ["OWNER", "ADMIN", "RECRUITER"] } },
  });
  if (!membership)
    return NextResponse.json({ success: false, message: "Company membership required" }, { status: 403 });
  const employer = await prisma.employerProfile.findUnique({ where: { userId: session.user.id } });
  if (!employer) return NextResponse.json({ success: false, message: "Employer profile required" }, { status: 403 });
  const parsed = jobSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid job details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const data = parsed.data;
  if (data.applicationDeadline && new Date(data.applicationDeadline) <= new Date())
    return NextResponse.json(
      { success: false, message: "Application deadline must be in the future" },
      { status: 400 },
    );
  const category = await prisma.jobCategory.findUnique({ where: { id: data.categoryId } });
  if (!category || !category.isActive)
    return NextResponse.json({ success: false, message: "Invalid job category" }, { status: 400 });
  const slugBase = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const slug = `${slugBase}-${randomBytes(3).toString("hex")}`;
  const job = await prisma.job.create({
    data: {
      ...data,
      applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline) : null,
      employerId: employer.id,
      companyId: membership.companyId,
      slug,
      status: "DRAFT",
    },
  });
  return NextResponse.json(
    { success: true, message: "Job draft created", data: { id: job.id, slug: job.slug, status: job.status } },
    { status: 201 },
  );
}
