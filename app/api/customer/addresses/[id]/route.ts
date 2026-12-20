import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const parsed = z
    .object({
      label: z.string().trim().min(1).max(50).optional(),
      addressLine: z.string().trim().min(5).max(300).optional(),
      landmark: z.string().trim().max(100).optional(),
      city: z.string().trim().min(1).max(100).optional(),
      state: z.string().trim().min(1).max(100).optional(),
      postalCode: z.string().trim().min(4).max(12).optional(),
      country: z.string().trim().max(100).optional(),
      latitude: z.coerce.number().min(-90).max(90).optional(),
      longitude: z.coerce.number().min(-180).max(180).optional(),
      isDefault: z.boolean().optional(),
    })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid address" }, { status: 400 });
  const existing = await prisma.customerAddress.findFirst({ where: { id, userId: session.user.id } });
  if (!existing) return NextResponse.json({ success: false, message: "Address not found" }, { status: 404 });
  await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault)
      await tx.customerAddress.updateMany({ where: { userId: session.user.id }, data: { isDefault: false } });
    await tx.customerAddress.update({ where: { id }, data: parsed.data });
  });
  return NextResponse.json({ success: true, message: "Address updated", data: {} });
}
