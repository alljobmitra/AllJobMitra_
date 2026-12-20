import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const onboardingSchema = z.object({
  profession: z.string().trim().min(2).max(100),
  bio: z.string().trim().max(2000).optional(),
  experience: z.coerce.number().int().min(0).max(60).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  serviceRadius: z.coerce.number().int().min(2).max(50).optional(),
  services: z
    .array(
      z.object({
        serviceId: z.string(),
        startingPrice: z.coerce.number().positive(),
        pricingType: z.enum(["FIXED", "HOURLY", "STARTING", "INSPECTION", "CUSTOM"]),
      }),
    )
    .min(1)
    .max(50),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles?.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  const parsed = onboardingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid worker details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );

  const data = parsed.data;
  await prisma.$transaction(async (tx) => {
    const profile = await tx.workerProfile.upsert({
      where: { userId: session.user.id },
      update: {
        profession: data.profession,
        bio: data.bio,
        experience: data.experience,
        city: data.city,
        state: data.state,
        country: data.country,
        serviceRadius: data.serviceRadius,
      },
      create: {
        userId: session.user.id,
        profession: data.profession,
        bio: data.bio,
        experience: data.experience,
        city: data.city,
        state: data.state,
        country: data.country,
        serviceRadius: data.serviceRadius,
      },
    });
    await tx.workerServiceProfile.deleteMany({ where: { workerProfileId: profile.id } });
    await tx.workerServiceProfile.createMany({
      data: data.services.map((entry) => ({
        workerProfileId: profile.id,
        serviceId: entry.serviceId,
        startingPrice: entry.startingPrice,
        pricingType: entry.pricingType,
        isActive: true,
      })),
    });
  });
  return NextResponse.json({ success: true, message: "Professional profile saved", data: {} });
}
