import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { BookingMapPlaceholder } from "@/components/tracking/BookingMapPlaceholder";

export default async function TrackBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const { id } = await params;
  let locationStatus = "STOPPED";
  let latitude: number | null = null;
  let longitude: number | null = null;
  let lastUpdatedAt: string | null = null;
  if (process.env.DATABASE_URL) {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id },
        include: { workerProfile: true, locationSession: true },
      });
      if (!booking || (booking.customerId !== session.user.id && booking.workerProfile.userId !== session.user.id))
        return (
          <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-16">
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
              <h1 className="text-2xl font-black text-[var(--dark-navy)]">Tracking unavailable</h1>
              <p className="mt-2 text-sm text-[var(--muted)]">
                This booking is unavailable or you are not an authorized participant.
              </p>
            </div>
          </main>
        );
      const location = booking.locationSession;
      if (location?.status === "ACTIVE") {
        locationStatus =
          !location.lastUpdatedAt || Date.now() - location.lastUpdatedAt.getTime() > 5 * 60 * 1000 ? "STALE" : "ACTIVE";
        if (locationStatus === "ACTIVE") {
          latitude = location.lastLatitude ? Number(location.lastLatitude) : null;
          longitude = location.lastLongitude ? Number(location.lastLongitude) : null;
          lastUpdatedAt = location.lastUpdatedAt?.toISOString() || null;
        }
      } else locationStatus = location?.status || "STOPPED";
    } catch {}
  }
  return (
    <main className="min-h-[70vh] bg-[var(--background)]">
      <div className="mx-auto max-w-[1000px] px-5 py-8 lg:px-8">
        <h1 className="text-3xl font-black text-[var(--dark-navy)]">Live booking tracking</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Location updates are visible only to the authorized booking participants.
        </p>
        <div className="mt-6">
          <BookingMapPlaceholder
            status={locationStatus}
            latitude={latitude}
            longitude={longitude}
            lastUpdatedAt={lastUpdatedAt}
          />
        </div>
      </div>
    </main>
  );
}
