import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db/prisma";
import { CheckCircle2, MapPin, Star } from "lucide-react";
import { ServiceRequestForm } from "@/components/services/ServiceRequestForm";
import { getSafeImageSource } from "@/config/image-assets";

export default async function ProfessionalProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let profile = null;
  if (process.env.DATABASE_URL) {
      profile = await prisma.workerProfile.findUnique({
        where: { id },
        include: {
          user: { select: { name: true, image: true } },
          serviceProfiles: { where: { isActive: true }, include: { service: { include: { category: true } } } },
          locations: { orderBy: { locationUpdatedAt: "desc" }, take: 1 },
          serviceAreas: true,
          reviews: { orderBy: { createdAt: "desc" }, take: 10, include: { customer: { select: { name: true } } } },
        },
      });
  }
  if (!profile)
    return (
      <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-16 lg:px-8">
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
          <h1 className="text-2xl font-black text-[var(--dark-navy)]">Professional not found</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            This profile may be unavailable or has not been published for discovery.
          </p>
          <Link
            href="/services"
            className="mt-5 inline-block rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-black text-white"
          >
            Browse services
          </Link>
        </div>
      </main>
    );
  const ratings = profile.reviews.map((review) => review.rating);
  const average = ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null;
  const profileImage = getSafeImageSource(profile.user.image);
  return (
    <main className="min-h-[70vh] bg-[var(--background)]">
      <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
        <div className="overflow-hidden rounded-[24px] border border-[var(--lavender)] bg-white">
          <div className="h-28 bg-[linear-gradient(120deg,#ECEBFF,#F8F8FF)]" />
          <div className="px-6 pb-7 sm:px-8">
            <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-[var(--lavender)] text-2xl font-bold text-[var(--primary)] shadow-lg">
                  {profileImage ? (
                    <Image
                      src={profileImage}
                      alt={`${profile.user.name || "Professional"} profile photo`}
                      fill
                      unoptimized={!profileImage.startsWith("/")}
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    (profile.user.name || "P")
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                  )}
                </div>
                <div className="pb-1">
                  <h1 className="text-2xl font-black text-[var(--dark-navy)]">{profile.user.name || "Professional"}</h1>
                  <p className="mt-1 text-sm font-bold text-[var(--primary)]">
                    {profile.profession || "Local professional"}
                  </p>
                </div>
              </div>
              <a href="#service-request" className="flex h-11 items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-center text-sm font-black text-white">
                Request a service
              </a>
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_280px]">
              <div>
                <section className="rounded-2xl border border-[var(--border)] p-5">
                  <h2 className="font-black text-[var(--dark-navy)]">About</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {profile.bio || "The professional has not added a biography yet."}
                  </p>
                </section>
                <section className="mt-4 rounded-2xl border border-[var(--border)] p-5">
                  <h2 className="font-black text-[var(--dark-navy)]">Services</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {profile.serviceProfiles.map((entry) => (
                      <div key={entry.id} className="rounded-xl bg-[var(--lavender)] p-3">
                        <p className="text-sm font-black text-[var(--dark-navy)]">{entry.service.name}</p>
                        <p className="mt-1 text-xs font-bold text-[var(--primary)]">
                          ₹{entry.startingPrice.toString()} · {entry.pricingType.replaceAll("_", " ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="mt-4 rounded-2xl border border-[var(--border)] p-5">
                  <h2 className="font-black text-[var(--dark-navy)]">Reviews</h2>
                  {profile.reviews.length ? (
                    <div className="mt-3 space-y-3">
                      {profile.reviews.map((review) => (
                        <div key={review.id} className="border-b border-[var(--border)] pb-3 last:border-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-black text-[var(--dark-navy)]">
                              {review.customer.name || "Customer"}
                            </span>
                            <span className="flex items-center text-sm font-black">
                              <Star className="mr-1 h-4 w-4 fill-amber-400 text-amber-400" />
                              {review.rating}
                            </span>
                          </div>
                          {review.review && <p className="mt-1 text-sm text-[var(--muted)]">{review.review}</p>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-[var(--muted)]">No reviews yet.</p>
                  )}
                </section>
              </div>
              <aside className="space-y-4">
                <div className="rounded-2xl border border-[var(--border)] p-5">
                  <p className="text-sm text-[var(--muted)]">Experience</p>
                  <p className="mt-1 font-black text-[var(--dark-navy)]">{profile.experience === null ? "Not provided" : `${profile.experience} years`}</p>
                  <p className="mt-4 text-sm text-[var(--muted)]">Rating</p>
                  <p className="mt-1 font-black text-[var(--dark-navy)]">
                    {average ? average.toFixed(1) : "No reviews yet"}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] p-5">
                  <p className="flex items-center gap-2 text-sm font-black text-[var(--dark-navy)]">
                    <MapPin className="h-4 w-4 text-[var(--primary)]" />
                    {profile.city || "City not provided"}
                  </p>
                  {profile.verificationStatus === "VERIFIED" && (
                    <p className="mt-3 flex items-center gap-2 text-xs font-black text-[var(--success)]">
                      <CheckCircle2 className="h-4 w-4" />
                      Verification completed
                    </p>
                  )}
                  {profile.availabilityStatus === "AVAILABLE" ? <p className="mt-3 text-xs font-bold text-green-700">Currently marked available</p> : <p className="mt-3 text-xs font-bold text-[var(--muted)]">Availability: {profile.availabilityStatus.toLowerCase()}</p>}
                </div>
              </aside>
            </div>
            <div id="service-request" className="mt-5 scroll-mt-24">
              <ServiceRequestForm
                workerProfileId={profile.id}
                services={profile.serviceProfiles.map((service) => ({
                  id: service.serviceId,
                  name: service.service.name,
                  price: service.startingPrice.toString(),
                }))}
                returnPath={`/professionals/${profile.id}#service-request`}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
