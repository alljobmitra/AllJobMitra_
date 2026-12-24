import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { MapPin, Search, Star } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { isMissingDatabaseTableError } from "@/lib/db/errors";
import type { VerificationStatus } from "@prisma/client";
import { ConversionBanner, FAQSection, FeatureGrid, PageHero, SectionHeading, StepList } from "@/components/public/PublicSections";
import Image from "next/image";
import { getServiceCategoryBySlug, imageAssets } from "@/config/image-assets";
import { SelectField, TextInput } from "@/components/ui/FormControls";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const params = await searchParams;
  const filtered = Object.values(params).some((value) => typeof value === "string" && value.trim());
  return {
    title: "Find Local Service Professionals | AllJobMitra",
    description: "Search service categories and professional profiles by skill and location, then manage your service request through AllJobMitra.",
    alternates: { canonical: "/services" },
    openGraph: { title: "Find Local Service Professionals | AllJobMitra", description: "Browse local service categories and professional profiles on AllJobMitra.", url: "/services", type: "website" },
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[var(--background)]">
          <div className="mx-auto max-w-[1280px] px-5 py-12 text-sm text-[var(--muted)] lg:px-8" role="status">
            Loading services...
          </div>
        </main>
      }
    >
      <ServicesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ServicesContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const query = (typeof params.query === "string" ? params.query : typeof params.search === "string" ? params.search : "").trim().slice(0, 100);
  const location = (typeof params.location === "string" ? params.location : "").trim().slice(0, 100);
  const category = (typeof params.category === "string" ? params.category : "").trim().slice(0, 100);
  const availableOnly = params.availability === "available";
  const sort = typeof params.sort === "string" ? params.sort : "relevance";
  if (/job|jobs|developer|engineer|sales|marketing|company|career|employment|hiring/i.test(query))
    redirect(`/jobs?q=${encodeURIComponent(query)}&location=${encodeURIComponent(location)}`);

  let categories: Array<{ id: string; name: string; slug: string }> = [];
  let databaseUnavailable = false;
  let professionals: Array<{
    id: string;
    profession: string | null;
    experience: number | null;
    city: string | null;
    verificationStatus: VerificationStatus;
    name: string | null;
    image: string | null;
    startingPrice: string | null;
    rating: number | null;
    reviewCount: number;
    availabilityStatus: string;
  }> = [];
  if (process.env.DATABASE_URL) {
    try {
      categories = await prisma.serviceCategory.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true },
      });
      const profiles = await prisma.workerProfile.findMany({
        where: {
          serviceProfiles: {
            some: { isActive: true, ...(category ? { service: { category: { slug: category } } } : {}) },
          },
          ...(availableOnly ? { availabilityStatus: "AVAILABLE" } : {}),
          AND: [
            ...(query
              ? [{
                  OR: [
                    { profession: { contains: query, mode: "insensitive" as const } },
                    { bio: { contains: query, mode: "insensitive" as const } },
                    { serviceProfiles: { some: { isActive: true, service: { name: { contains: query, mode: "insensitive" as const } } } } },
                  ],
                }]
              : []),
            ...(location
              ? [{
                  OR: [
                    { city: { contains: location, mode: "insensitive" as const } },
                    { locations: { some: { city: { contains: location, mode: "insensitive" as const } } } },
                    { serviceAreas: { some: { city: { contains: location, mode: "insensitive" as const } } } },
                  ],
                }]
              : []),
          ],
        },
        include: {
          user: { select: { name: true, image: true } },
          serviceProfiles: { where: { isActive: true }, take: 1, include: { service: { select: { name: true } } } },
          locations: { take: 1, orderBy: { locationUpdatedAt: "desc" } },
          reviews: { select: { rating: true } },
        },
        take: 24,
      });
      const sortedProfiles = [...profiles].sort((first, second) => {
        if (sort === "rating") {
          const firstRating = first.reviews.length ? first.reviews.reduce((sum, review) => sum + review.rating, 0) / first.reviews.length : -1;
          const secondRating = second.reviews.length ? second.reviews.reduce((sum, review) => sum + review.rating, 0) / second.reviews.length : -1;
          return secondRating - firstRating;
        }
        if (sort === "price") {
          const firstPrice = first.serviceProfiles[0]?.startingPrice.toNumber() ?? Number.POSITIVE_INFINITY;
          const secondPrice = second.serviceProfiles[0]?.startingPrice.toNumber() ?? Number.POSITIVE_INFINITY;
          return firstPrice - secondPrice;
        }
        return 0;
      });
      professionals = sortedProfiles.map((profile) => ({
        id: profile.id,
        profession: profile.serviceProfiles[0]?.service.name || profile.profession,
        experience: profile.experience,
        city: profile.locations[0]?.city || profile.city,
        verificationStatus: profile.verificationStatus,
        name: profile.user.name,
        image: profile.user.image,
        startingPrice: profile.serviceProfiles[0]?.startingPrice.toString() ?? null,
        rating: profile.reviews.length
          ? profile.reviews.reduce((sum, review) => sum + review.rating, 0) / profile.reviews.length
          : null,
        reviewCount: profile.reviews.length,
        availabilityStatus: profile.availabilityStatus,
      }));
    } catch (error) {
      if (!isMissingDatabaseTableError(error)) throw error;
      databaseUnavailable = true;
      console.error("Service marketplace tables are missing; run the pending Prisma migrations.");
    }
  }

  return (
    <main className="bg-[var(--background)]">
      <PageHero
        eyebrow="Local services marketplace"
        title="Find the right professional for work at home or nearby"
        description="Search service categories and registered professionals using the profile, location, availability, and pricing information available on AllJobMitra."
        primaryHref="#service-search"
        primaryLabel="Search professionals"
        secondaryHref="/for-workers"
        secondaryLabel="Join as a professional"
        image={imageAssets.serviceCategories[1].image}
      />
      <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
        <div id="service-search" className="scroll-mt-24 rounded-[22px] border border-[var(--lavender)] bg-white p-5 shadow-[0_12px_36px_rgba(48,36,169,.06)] lg:p-7">
          <div className="mb-5">
            <h2 className="text-3xl font-black text-[var(--dark-navy)]">
              {query ? `Results for ${query}` : "Search local services"}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {location ? `Profiles matching ${location}. ` : ""}Compare the details professionals have shared before sending a request.
            </p>
          </div>
          <form action="/services" method="get" className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_180px_auto]">
            <TextInput
              type="search"
              name="query"
              aria-label="Search services"
              leading={<Search className="h-4 w-4" aria-hidden="true" />}
              defaultValue={query}
              placeholder="Plumber, electrician, cleaner..."
            />
            <TextInput
              type="text"
              name="location"
              aria-label="City or area"
              leading={<MapPin className="h-4 w-4" aria-hidden="true" />}
              defaultValue={location}
              placeholder="City or area"
            />
            <label className="flex h-12 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm text-[var(--muted)]">
              <input type="checkbox" name="availability" value="available" defaultChecked={availableOnly} className="accent-[var(--primary)]" />
              Available now
            </label>
            <SelectField name="sort" defaultValue={sort} aria-label="Sort professionals">
              <option value="relevance">Recommended</option>
              <option value="rating">Highest rated</option>
              <option value="price">Price: low to high</option>
            </SelectField>
            <button type="submit" className="h-12 rounded-xl bg-[var(--primary)] px-6 text-sm font-black text-white">
              Search
            </button>
          </form>
        </div>

        {databaseUnavailable && (
          <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
            Service listings are temporarily unavailable while the database is being set up. Please try again later.
          </p>
        )}

        <section className="mt-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-[var(--dark-navy)]">Browse service categories</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Choose a category to narrow the professional list.</p>
            </div>
            <Link href="/services" className="text-sm font-black text-[var(--primary)]">
              Clear category
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.length ? (
              categories.map((item) => {
                const asset = getServiceCategoryBySlug(item.slug);
                return (
                  <Link
                    key={item.id}
                    href={`/services?category=${item.slug}${location ? `&location=${encodeURIComponent(location)}` : ""}`}
                    aria-current={category === item.slug ? "page" : undefined}
                    className={`group overflow-hidden rounded-xl border bg-white text-sm font-bold transition hover:shadow-sm ${category === item.slug ? "border-[var(--primary)] text-[var(--primary)]" : "border-[var(--border)] text-[var(--dark-navy)] hover:border-[#c5c1f6]"}`}
                  >
                    {asset ? (
                      <Image
                        src={asset.image.src}
                        alt={asset.image.alt}
                        width={asset.image.width}
                        height={asset.image.height}
                        sizes="(max-width: 639px) 48vw, (max-width: 1023px) 31vw, 19vw"
                        className="aspect-[3/2] w-full object-cover"
                      />
                    ) : null}
                    <span className="block px-3 py-3">{item.name}</span>
                  </Link>
                );
              })
            ) : (
              <div className="w-full rounded-2xl border border-dashed border-[var(--border)] bg-white p-6 text-sm text-[var(--muted)]">
                Service categories will appear after the database is migrated and seeded.
              </div>
            )}
          </div>
        </section>

        <section className="mt-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-[var(--dark-navy)]">Professionals matching your search</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{availableOnly ? "Showing profiles marked available." : "Availability and service coverage vary by profile."}</p>
            </div>
            <Link href="/how-it-works" className="text-sm font-bold text-[var(--primary)]">How bookings work</Link>
          </div>
          {professionals.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {professionals.map((profile) => (
                <article key={profile.id} className="rounded-2xl border border-[var(--border)] bg-white p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-black text-[var(--primary)]">{profile.profession}</p>
                      <h3 className="mt-1 text-lg font-black text-[var(--dark-navy)]">
                        {profile.name || "Professional"}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {profile.city || "Location not provided"}
                        {profile.experience !== null ? ` · ${profile.experience} yr experience` : ""}
                      </p>
                    </div>
                    {profile.verificationStatus === "VERIFIED" && (
                      <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-black text-[var(--success)]">
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                    <span className="flex items-center text-sm font-black text-[var(--dark-navy)]">
                      <Star className="mr-1 h-4 w-4 fill-amber-400 text-amber-400" />
                      {profile.rating ? profile.rating.toFixed(1) : "New"}
                      {profile.reviewCount ? ` (${profile.reviewCount})` : ""}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${profile.availabilityStatus === "AVAILABLE" ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"}`}>
                      {profile.availabilityStatus === "AVAILABLE" ? "Available" : profile.availabilityStatus.toLowerCase()}
                    </span>
                    {profile.startingPrice && (
                      <span className="text-sm font-black text-[var(--dark-navy)]">₹{profile.startingPrice}</span>
                    )}
                  </div>
                  <Link
                    href={`/professionals/${profile.id}`}
                    className="mt-4 flex h-11 items-center justify-center rounded-xl bg-[var(--primary)] text-sm font-black text-white"
                  >
                    View and book
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
              <p className="font-black text-[var(--dark-navy)]">No professionals match this search yet</p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Eligible registered professionals will appear here from PostgreSQL.
              </p>
            </div>
          )}
        </section>
      </div>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="How service booking works" title="Know what to expect after choosing a professional" description="Booking status is updated through the platform workflow; location tracking is not presented unless configured and enabled for the booking." />
          <StepList items={[
            { title: "Describe the work", description: "Choose a relevant category and share the service requirement and preferred time." },
            { title: "Review profile information", description: "Check skills, location, stated availability, verification status, and displayed pricing before requesting." },
            { title: "Wait for a response", description: "The professional can review and respond to your request. You can follow status changes from your bookings." },
            { title: "Complete and share feedback", description: "After the service, update the booking through the supported completion and review flow." },
          ]} />
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="A transparent marketplace" title="Compare service details before you book" description="Profiles and booking controls help users make informed choices without suggesting guarantees about quality, response time, or availability." />
          <FeatureGrid items={[
            { title: "Profile and skills", description: "Use listed skills and experience to assess whether a profile suits your requirement." },
            { title: "Service location", description: "Review the service area and location information added by the professional." },
            { title: "Availability status", description: "Availability reflects a profile setting and may change; confirm timing in the request conversation." },
            { title: "Published pricing", description: "Prices appear only when provided. Confirm the final scope and amount before service begins." },
            { title: "Booking lifecycle", description: "Follow request and service progress from the booking record." },
            { title: "Verification context", description: "A verified label indicates a completed platform review, not a service-quality guarantee." },
          ]} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[980px] px-5 lg:px-8">
          <SectionHeading eyebrow="Service FAQs" title="Questions about finding and booking help" />
          <FAQSection items={[
            { question: "Can I request a professional without signing in?", answer: "Public profiles can be explored as a visitor. Booking requests require a customer account so the platform can associate the request with you." },
            { question: "Are displayed prices final?", answer: "A starting price is profile information and may not cover every requirement. Confirm scope and any final quote with the professional before work begins." },
            { question: "Does available status guarantee a time slot?", answer: "No. It reflects the professional’s current profile setting. Confirm a suitable schedule when you submit or discuss the request." },
            { question: "Can I track a professional in real time?", answer: "Only when location sharing is explicitly enabled for a booking and the configured realtime service is available. Booking status is separate from live location." },
            { question: "How do I report a problem?", answer: "Use the dispute or support category on the contact page and include the booking reference." },
            { question: "How can a professional join?", answer: "Create an account and choose the professional-services role, then complete profile and service details." },
          ]} />
        </div>
      </section>
      <ConversionBanner title="Find a professional for your next task" description="Search service categories and compare registered profiles, or create a professional account to offer your skills." primaryHref="/register" primaryLabel="Get started" secondaryHref="/for-workers" secondaryLabel="For professionals" />
    </main>
  );
}
