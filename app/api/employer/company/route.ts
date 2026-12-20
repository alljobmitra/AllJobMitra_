import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const companySchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(160)
    .optional(),
  description: z.string().trim().max(5000).optional(),
  website: z.string().url().optional().or(z.literal("")),
  industry: z.string().trim().max(100).optional(),
  companySize: z.string().trim().max(50).optional(),
  headquarters: z.string().trim().max(200).optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: { company: true },
  });
  if (!membership) return NextResponse.json({ success: true, data: { company: null } });
  return NextResponse.json({
    success: true,
    data: { company: membership.company, role: membership.role, permissions: membership.permissions },
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = companySchema
    .extend({
      name: z.string().trim().min(2).max(150),
      slug: z
        .string()
        .trim()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .max(160),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid company details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  const existing = await prisma.companyMember.findFirst({ where: { userId: session.user.id } });
  if (existing)
    return NextResponse.json({ success: false, message: "Company profile already exists" }, { status: 409 });
  const company = await prisma.$transaction(async (tx) => {
    const created = await tx.company.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        website: parsed.data.website || null,
        industry: parsed.data.industry,
        companySize: parsed.data.companySize,
        headquarters: parsed.data.headquarters,
        logoUrl: parsed.data.logoUrl || null,
      },
    });
    await tx.companyMember.create({
      data: {
        companyId: created.id,
        userId: session.user.id,
        role: "OWNER",
        permissions: ["MANAGE_COMPANY", "MANAGE_JOBS", "MANAGE_APPLICANTS", "MANAGE_INTERVIEWS"],
      },
    });
    return created;
  });
  return NextResponse.json({ success: true, message: "Company created", data: { id: company.id } }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id, role: { in: ["OWNER", "ADMIN"] } },
  });
  if (!membership) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  const parsed = companySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid company details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  await prisma.company.update({ where: { id: membership.companyId }, data: parsed.data });
  return NextResponse.json({ success: true, message: "Company updated", data: {} });
}
