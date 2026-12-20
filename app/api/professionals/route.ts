import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

const decimal = z.coerce.number().min(-90).max(90);
const longitude = z.coerce.number().min(-180).max(180);

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = z
    .object({
      latitude: decimal.optional(),
      longitude: longitude.optional(),
      radiusKm: z.coerce.number().min(2).max(50).default(5),
      city: z.string().trim().max(100).optional(),
      category: z.string().trim().max(100).optional(),
      serviceId: z.string().trim().optional(),
      available: z.enum(["true", "false"]).optional(),
      verified: z.enum(["true", "false"]).optional(),
      page: z.coerce.number().int().min(1).max(1000).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(20),
    })
    .safeParse(params);
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid professional search" }, { status: 400 });

  const {
    latitude,
    longitude: lng,
    radiusKm,
    city,
    category,
    serviceId,
    available,
    verified,
    page,
    limit,
  } = parsed.data;
  const profiles = await prisma.workerProfile.findMany({
    where: {
      verificationStatus: verified === "true" ? "VERIFIED" : undefined,
      availabilityStatus: available === "true" ? "AVAILABLE" : available === "false" ? "UNAVAILABLE" : undefined,
      city: city ? { equals: city, mode: "insensitive" } : undefined,
      serviceProfiles: {
        some: {
          isActive: true,
          ...(serviceId ? { serviceId } : {}),
          ...(category ? { service: { category: { slug: category } } } : {}),
        },
      },
    },
    include: {
      user: { select: { id: true, name: true, image: true } },
      serviceProfiles: { where: { isActive: true }, include: { service: { include: { category: true } } } },
      locations: { orderBy: { locationUpdatedAt: "desc" }, take: 1 },
      serviceAreas: true,
      reviews: { select: { rating: true } },
    },
    skip: (page - 1) * limit,
    take: limit,
  });

  const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const rad = (value: number) => (value * Math.PI) / 180;
    const dLat = rad(lat2 - lat1),
      dLon = rad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const eligible: Array<{ profile: (typeof profiles)[number]; distance: number | null }> = [];
  for (const profile of profiles) {
    const location = profile.locations[0];
    if (!location) continue;
    if (latitude !== undefined && lng !== undefined) {
      const distance = haversine(latitude, lng, Number(location.latitude), Number(location.longitude));
      const withinArea = profile.serviceAreas.some((area) => {
        const areaDistance = haversine(Number(area.centerLatitude), Number(area.centerLongitude), latitude, lng);
        return areaDistance <= Number(area.radiusKm);
      });
      if (distance <= radiusKm && withinArea) eligible.push({ profile, distance });
    } else {
      eligible.push({ profile, distance: null });
    }
  }
  eligible.sort((a, b) => (a.distance ?? Number.MAX_SAFE_INTEGER) - (b.distance ?? Number.MAX_SAFE_INTEGER));

  const items = eligible.map(({ profile, distance }) => {
    const ratings = profile.reviews.map((review) => review.rating);
    return {
      id: profile.id,
      name: profile.user.name,
      image: profile.user.image,
      profession: profile.profession,
      experience: profile.experience,
      verificationStatus: profile.verificationStatus,
      availabilityStatus: profile.availabilityStatus,
      distanceKm: distance === null ? null : Number(distance.toFixed(2)),
      averageRating: ratings.length
        ? Number((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(2))
        : null,
      reviewCount: ratings.length,
      services: profile.serviceProfiles.map((entry) => ({
        id: entry.service.id,
        name: entry.service.name,
        startingPrice: entry.startingPrice.toString(),
        pricingType: entry.pricingType,
      })),
    };
  });

  return NextResponse.json({ success: true, data: { items, pagination: { page, limit, total: items.length } } });
}
