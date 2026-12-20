import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const parsed = z
    .object({
      q: z.string().trim().min(1).max(100),
      city: z.string().trim().max(100).optional(),
      type: z.enum(["all", "professionals", "services", "jobs", "employers", "businesses"]).default("all"),
    })
    .safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success)
    return NextResponse.json({ success: false, error: { message: "Invalid search query" } }, { status: 400 });
  const { q, city, type } = parsed.data;
  const contains = { contains: q, mode: "insensitive" as const };
  const [professionals, services, jobs, employers, businesses] = await Promise.all([
    type === "all" || type === "professionals" || type === "services"
      ? prisma.workerProfile.findMany({
          where: {
            verificationStatus: "VERIFIED",
            ...(city
              ? {
                  AND: [
                    {
                      OR: [
                        { city: { contains: city, mode: "insensitive" as const } },
                        { locations: { some: { city: { contains: city, mode: "insensitive" as const } } } },
                        { serviceAreas: { some: { city: { contains: city, mode: "insensitive" as const } } } },
                      ],
                    },
                  ],
                }
              : {}),
            OR: [
              { profession: contains },
              { bio: contains },
              { serviceProfiles: { some: { isActive: true, service: { name: contains } } } },
            ],
          },
          include: {
            user: { select: { id: true, name: true, image: true } },
            serviceProfiles: { where: { isActive: true }, take: 1, include: { service: { select: { name: true } } } },
          },
          take: 10,
        })
      : [],
    type === "all" || type === "services"
      ? prisma.service.findMany({
          where: { isActive: true, OR: [{ name: contains }, { description: contains }] },
          include: { category: { select: { name: true, slug: true } } },
          take: 10,
        })
      : [],
    type === "all" || type === "jobs"
      ? prisma.job.findMany({
          where: {
            status: "PUBLISHED",
            ...(city ? { city: { contains: city, mode: "insensitive" as const } } : {}),
            AND: [
              { OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: new Date() } }] },
              { OR: [{ title: contains }, { description: contains }, { skills: { hasSome: [q] } }] },
            ],
          },
          include: { company: { select: { id: true, name: true, slug: true } } },
          take: 10,
        })
      : [],
    type === "all" || type === "employers"
      ? prisma.employerProfile.findMany({
          where: { verificationStatus: "VERIFIED", OR: [{ companyName: contains }, { companyDescription: contains }] },
          take: 10,
        })
      : [],
    type === "all" || type === "businesses"
      ? prisma.company.findMany({
          where: { verificationStatus: "VERIFIED", OR: [{ name: contains }, { description: contains }] },
          take: 10,
        })
      : [],
  ]);
  return NextResponse.json({
    success: true,
    data: { q, professionals, services, jobs, employers, businesses },
    source: "persisted-records",
  });
}
