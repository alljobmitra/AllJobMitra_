import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const addressSchema = z.object({
  label: z.string().trim().min(1).max(50),
  addressLine: z.string().trim().min(5).max(300),
  landmark: z.string().trim().max(100).optional(),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(4).max(12),
  country: z.string().trim().max(100).default("India"),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const addresses = await prisma.customerAddress.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ success: true, data: { addresses } });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = addressSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid address", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault)
      await tx.customerAddress.updateMany({ where: { userId: session.user.id }, data: { isDefault: false } });
    await tx.customerAddress.create({ data: { ...parsed.data, userId: session.user.id } });
  });
  return NextResponse.json({ success: true, message: "Address added", data: {} }, { status: 201 });
}
