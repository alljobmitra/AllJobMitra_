import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!session.user.roles.includes("WORKER"))
    return NextResponse.json({ success: false, message: "Worker role required" }, { status: 403 });
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const profile = await prisma.workerProfile.findUnique({
    where: { userId: session.user.id },
    include: { reviews: { select: { rating: true } }, serviceProfiles: { select: { id: true } } },
  });
  if (!profile)
    return NextResponse.json({
      success: true,
      data: { profileCompletion: 0, requests: 0, active: 0, completed: 0, averageRating: null },
    });
  const [requests, active, completed] = await Promise.all([
    prisma.booking.count({ where: { workerProfileId: profile.id, status: "REQUESTED" } }),
    prisma.booking.count({
      where: {
        workerProfileId: profile.id,
        status: { in: ["ACCEPTED", "CONFIRMED", "ON_THE_WAY", "ARRIVED", "IN_PROGRESS"] },
      },
    }),
    prisma.booking.count({ where: { workerProfileId: profile.id, status: "COMPLETED" } }),
  ]);
  const profileCompletion =
    [profile.profession, profile.bio, profile.experience !== null, profile.city, profile.serviceProfiles].filter(
      Boolean,
    ).length * 20;
  const averageRating = profile.reviews.length
    ? profile.reviews.reduce((sum, review) => sum + review.rating, 0) / profile.reviews.length
    : null;
  return NextResponse.json({
    success: true,
    data: { profileCompletion: Math.min(profileCompletion, 100), requests, active, completed, averageRating },
  });
}
