import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const parsed = z
    .object({
      category: z.string().optional(),
      query: z.string().trim().max(100).optional(),
      page: z.coerce.number().int().min(1).max(1000).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
    })
    .safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid service search" }, { status: 400 });
  const { category, query, page, limit } = parsed.data;
  const where = {
    isActive: true,
    ...(category ? { category: { is: { slug: category } } } : {}),
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { description: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.service.findMany({
      where,
      include: { category: { select: { id: true, name: true, slug: true } } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { name: "asc" },
    }),
    prisma.service.count({ where }),
  ]);
  return NextResponse.json({
    success: true,
    data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
}
