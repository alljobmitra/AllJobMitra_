import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

const bookingSchema = z.object({
  workerProfileId: z.string().min(1),
  serviceId: z.string().min(1),
  customerAddressId: z.string().min(1),
  description: z.string().trim().min(10).max(2000),
  scheduledAt: z.string().datetime(),
  estimatedDuration: z.coerce.number().int().min(15).max(1440).optional(),
  idempotencyKey: z.string().trim().min(8).max(100).optional(),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (
    !session.user.roles?.includes("CUSTOMER") &&
    !session.user.roles?.includes("WORKER") &&
    !session.user.roles?.includes("EMPLOYER") &&
    !session.user.roles?.includes("JOB_SEEKER")
  )
    return NextResponse.json({ success: false, message: "Customer role required" }, { status: 403 });
  const parsed = bookingSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { success: false, message: "Invalid booking details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );

  const data = parsed.data;
  if (data.idempotencyKey) {
    const existing = await prisma.booking.findUnique({ where: { idempotencyKey: data.idempotencyKey } });
    if (existing && existing.customerId === session.user.id)
      return NextResponse.json(
        {
          success: true,
          message: "Booking already created",
          data: { id: existing.id, bookingReference: existing.bookingReference, status: existing.status },
        },
        { status: 200 },
      );
  }

  const address = await prisma.customerAddress.findFirst({
    where: { id: data.customerAddressId, userId: session.user.id },
  });
  if (!address) return NextResponse.json({ success: false, message: "Customer address not found" }, { status: 404 });
  const worker = await prisma.workerProfile.findUnique({
    where: { id: data.workerProfileId },
    include: {
      user: { select: { id: true } },
      serviceProfiles: { where: { serviceId: data.serviceId, isActive: true }, include: { service: true } },
    },
  });
  if (!worker || worker.serviceProfiles.length === 0)
    return NextResponse.json({ success: false, message: "Professional does not offer this service" }, { status: 422 });

  const reference = `AJM-${new Date().getUTCFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
  try {
    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          bookingReference: reference,
          idempotencyKey: data.idempotencyKey,
          customerId: session.user.id,
          workerProfileId: data.workerProfileId,
          serviceId: data.serviceId,
          customerAddressId: data.customerAddressId,
          description: data.description,
          scheduledAt: new Date(data.scheduledAt),
          estimatedDuration: data.estimatedDuration,
          status: "REQUESTED",
        },
      });
      await tx.bookingStatusHistory.create({
        data: {
          bookingId: created.id,
          previousStatus: null,
          newStatus: "REQUESTED",
          changedBy: session.user.id,
          note: "Booking request created",
        },
      });
      await tx.notification.create({
        data: {
          userId: worker.user.id,
          type: "NEW_BOOKING_REQUEST",
          title: "New service request",
          body: `A new booking request ${reference} was received.`,
          link: `/worker/bookings/${created.id}`,
        },
      });
      return created;
    });
    return NextResponse.json(
      {
        success: true,
        message: "Booking request submitted",
        data: { id: booking.id, bookingReference: booking.bookingReference, status: booking.status },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Booking creation failed", error);
    return NextResponse.json({ success: false, message: "Unable to create booking" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const page = Math.min(Math.max(Number(request.nextUrl.searchParams.get("page") ?? 1), 1), 1000);
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit") ?? 20), 1), 100);
  const workerProfile = await prisma.workerProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  const where =
    workerProfile && session.user.roles?.includes("WORKER")
      ? { workerProfileId: workerProfile.id }
      : { customerId: session.user.id };
  const [items, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        service: { select: { name: true } },
        workerProfile: { include: { user: { select: { name: true } } } },
        customerAddress: { select: { label: true, city: true, state: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.booking.count({ where }),
  ]);
  return NextResponse.json({ success: true, data: { items, pagination: { page, limit, total } } });
}
