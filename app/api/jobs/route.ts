import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = z
    .object({
      q: z.string().trim().max(100).optional(),
      category: z.string().trim().optional(),
      city: z.string().trim().optional(),
      employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY", "FREELANCE"]).optional(),
      workplaceType: z.enum(["ON_SITE", "REMOTE", "HYBRID"]).optional(),
      minSalary: z.coerce.number().int().positive().max(100_000_000).optional(),
      experience: z.coerce.number().int().min(0).max(60).optional(),
      page: z.coerce.number().int().min(1).max(1000).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
    })
    .safeParse(params);
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid job search" }, { status: 400 });
  const { q, category, city, employmentType, workplaceType, minSalary, experience, page, limit } = parsed.data;
  const where = {
    status: "PUBLISHED" as const,
    ...(category ? { category: { is: { slug: category } } } : {}),
    ...(city ? { city: { equals: city, mode: "insensitive" as const } } : {}),
    ...(employmentType ? { employmentType } : {}),
    ...(workplaceType ? { workplaceType } : {}),
    ...(minSalary !== undefined ? { salaryMin: { gte: minSalary } } : {}),
    AND: [
      ...(q
        ? [{
            OR: [
              { title: { contains: q, mode: "insensitive" as const } },
              { description: { contains: q, mode: "insensitive" as const } },
              { skills: { hasSome: [q] } },
            ],
          }]
        : []),
      ...(experience !== undefined
        ? [{
            experienceMin: { lte: experience },
            OR: [{ experienceMax: null }, { experienceMax: { gte: experience } }],
          }]
        : []),
      { OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: new Date() } }] },
    ],
  };
  const [items, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        company: { select: { id: true, name: true, slug: true, logoUrl: true, verificationStatus: true } },
        employer: { select: { companyName: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.job.count({ where }),
  ]);
  return NextResponse.json({
    success: true,
    data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
}
