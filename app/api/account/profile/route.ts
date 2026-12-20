import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  preferredLanguage: z.string().trim().max(50).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      customerProfile: true,
      workerProfile: true,
      jobSeekerProfile: true,
      employerProfile: true,
      roles: { include: { role: true } },
    },
  });
  if (!user) return NextResponse.json({ success: false, message: "Account not found" }, { status: 404 });
  return NextResponse.json({
    success: true,
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      image: user.image,
      emailVerified: Boolean(user.emailVerified),
      roles: user.roles.map((entry) => entry.role.name),
      profiles: {
        customer: user.customerProfile,
        worker: user.workerProfile,
        jobSeeker: user.jobSeekerProfile,
        employer: user.employerProfile,
      },
    },
  });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid profile details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );

  const data = parsed.data;
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: session.user.id }, data: { name: data.name, phone: data.phone } });
    if (
      data.city !== undefined ||
      data.state !== undefined ||
      data.country !== undefined ||
      data.preferredLanguage !== undefined
    ) {
      await Promise.all([
        tx.customerProfile.updateMany({
          where: { userId: session.user.id },
          data: {
            city: data.city,
            state: data.state,
            country: data.country,
            preferredLanguage: data.preferredLanguage,
          },
        }),
        tx.workerProfile.updateMany({
          where: { userId: session.user.id },
          data: { city: data.city, state: data.state, country: data.country },
        }),
        tx.jobSeekerProfile.updateMany({
          where: { userId: session.user.id },
          data: { city: data.city, state: data.state, country: data.country },
        }),
      ]);
    }
  });
  return NextResponse.json({ success: true, message: "Profile updated", data: {} });
}
