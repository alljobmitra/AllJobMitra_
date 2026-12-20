import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const { id } = await params;
  const profile = await prisma.workerProfile.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, image: true } },
      serviceProfiles: { where: { isActive: true }, include: { service: { include: { category: true } } } },
      locations: { orderBy: { locationUpdatedAt: "desc" }, take: 1 },
      serviceAreas: true,
      availability: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] },
      reviews: {
        include: { customer: { select: { name: true } }, booking: { select: { id: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });
  if (!profile) return NextResponse.json({ success: false, message: "Professional not found" }, { status: 404 });
  const ratings = profile.reviews.map((review) => review.rating);
  const completedCount = await prisma.booking.count({ where: { workerProfileId: profile.id, status: "COMPLETED" } });
  return NextResponse.json({
    success: true,
    data: {
      id: profile.id,
      name: profile.user.name,
      image: profile.user.image,
      profession: profile.profession,
      experience: profile.experience,
      bio: profile.bio,
      verificationStatus: profile.verificationStatus,
      availabilityStatus: profile.availabilityStatus,
      city: profile.city,
      state: profile.state,
      country: profile.country,
      completedCount,
      averageRating: ratings.length
        ? Number((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(2))
        : null,
      reviewCount: ratings.length,
      services: profile.serviceProfiles.map((entry) => ({
        id: entry.service.id,
        name: entry.service.name,
        category: entry.service.category.name,
        startingPrice: entry.startingPrice.toString(),
        pricingType: entry.pricingType,
      })),
      serviceAreas: profile.serviceAreas.map((area) => ({
        radiusKm: area.radiusKm.toString(),
        city: area.city,
        state: area.state,
        country: area.country,
      })),
      availability: profile.availability.map((slot) => ({
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        isAvailable: slot.isAvailable,
      })),
      reviews: profile.reviews.map((review) => ({
        rating: review.rating,
        review: review.review,
        createdAt: review.createdAt,
        customerName: review.customer.name,
      })),
    },
  });
}
