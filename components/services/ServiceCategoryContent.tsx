import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { ConversionBanner, PageHero, SectionHeading } from "@/components/public/PublicSections";
import { getServiceCategoryBySlug } from "@/config/image-assets";

export async function ServiceCategoryContent({ categorySlug, serviceSlug }: { categorySlug: string; serviceSlug?: string }) {
  if (!process.env.DATABASE_URL) {
    return (
      <main className="mx-auto min-h-[65vh] max-w-[900px] px-5 py-16">
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-8 text-center">
          <h1 className="text-2xl font-black text-[var(--dark-navy)]">Service directory is not connected</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Connect the configured marketplace database to load service categories and professional profiles.</p>
          <Link href="/services" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white">Browse services</Link>
        </div>
      </main>
    );
  }

  const category = await prisma.serviceCategory.findFirst({ where: { slug: categorySlug, isActive: true } });
  if (!category) notFound();

  const service = serviceSlug
    ? await prisma.service.findFirst({ where: { slug: serviceSlug, categoryId: category.id, isActive: true } })
    : null;
  if (serviceSlug && !service) notFound();

  const [services, profiles] = await Promise.all([
    prisma.service.findMany({
      where: { categoryId: category.id, isActive: true },
      select: { id: true, name: true, slug: true, description: true },
      orderBy: { name: "asc" },
    }),
    prisma.workerProfile.findMany({
      where: {
        serviceProfiles: {
          some: {
            isActive: true,
            service: { categoryId: category.id, ...(service ? { id: service.id } : {}) },
          },
        },
      },
      include: {
        user: { select: { name: true } },
        serviceProfiles: {
          where: { isActive: true, ...(service ? { serviceId: service.id } : {}) },
          include: { service: { select: { name: true } } },
          orderBy: { startingPrice: "asc" },
          take: 3,
        },
        locations: { take: 1, orderBy: { locationUpdatedAt: "desc" } },
        reviews: { select: { rating: true } },
      },
      orderBy: [{ availabilityStatus: "asc" }],
      take: 30,
    }),
  ]);
  const title = service?.name ?? category.name;
  const description = service?.description || category.description ||
    `Browse registered professionals offering ${title.toLowerCase()} services. Review profile details, service areas, availability, and any published starting price before sending a request.`;

  return (
    <main className="bg-[var(--background)]">
      <PageHero
        eyebrow={service ? `${category.name} service` : "Service category"}
        title={`${title} professionals`}
        description={description}
        primaryHref="/services"
        primaryLabel="Search all services"
        secondaryHref="/for-workers"
        secondaryLabel="Join as a professional"
        image={getServiceCategoryBySlug(category.slug)?.image}
      />
      <div className="mx-auto max-w-[1280px] px-5 py-9 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-[var(--muted)]">
          <Link href="/services" className="font-bold text-[var(--primary)]">Services</Link>
          <span className="px-2">/</span>
          <Link href={`/services/${category.slug}`} className="font-bold text-[var(--primary)]">{category.name}</Link>
          {service ? <><span className="px-2">/</span>{service.name}</> : null}
        </nav>
        {services.length > 1 ? (
          <section className="mt-7 rounded-2xl border border-[var(--border)] bg-white p-5">
            <SectionHeading eyebrow="Services in this category" title={`Choose a ${category.name.toLowerCase()} service`} />
            <div className="mt-4 flex flex-wrap gap-2">
              {services.map((item) => (
                <Link key={item.id} href={`/services/${category.slug}/${item.slug}`} className={`rounded-full border px-4 py-2 text-sm font-bold ${service?.id === item.id ? "border-[var(--primary)] bg-[var(--lavender)] text-[var(--primary)]" : "border-[var(--border)] text-[var(--dark-navy)] hover:border-[#c5c1f6]"}`}>
                  {item.name}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
        <section className="mt-9">
          <SectionHeading eyebrow="Professional discovery" title={service ? `Profiles offering ${service.name}` : `${category.name} professionals`} description="Review individual profiles and contact details before requesting work. Availability can change and a displayed price may not cover every requirement." />
          {profiles.length ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {profiles.map((profile) => {
                const rating = profile.reviews.length
                  ? profile.reviews.reduce((sum, review) => sum + review.rating, 0) / profile.reviews.length
                  : null;
                const city = profile.locations[0]?.city || profile.city;
                return (
                  <article key={profile.id} className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_5px_18px_rgba(24,28,63,.035)]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-black text-[var(--primary)]">{profile.profession || category.name}</p>
                        <h3 className="mt-1 text-lg font-black text-[var(--dark-navy)]">{profile.user.name || "Professional"}</h3>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${profile.availabilityStatus === "AVAILABLE" ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"}`}>
                        {profile.availabilityStatus === "AVAILABLE" ? "Available" : profile.availabilityStatus.toLowerCase()}
                      </span>
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--muted)]">
                      <MapPin className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                      {city || "Service location not provided"}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {profile.serviceProfiles.map((item) => (
                        <span key={item.id} className="rounded-full bg-[var(--lavender)] px-2.5 py-1 text-xs font-bold text-[var(--primary)]">{item.service.name}</span>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-4">
                      <span className="flex items-center gap-1 text-sm font-bold text-[var(--dark-navy)]">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {rating === null ? "No reviews" : `${rating.toFixed(1)} (${profile.reviews.length})`}
                      </span>
                      {profile.verificationStatus === "VERIFIED"
                        ? <span className="text-xs font-black text-green-700">Verified</span>
                        : <span className="text-xs font-bold text-[var(--muted)]">Verification {profile.verificationStatus.toLowerCase().replaceAll("_", " ")}</span>}
                    </div>
                    {profile.serviceProfiles[0] ? <p className="mt-2 text-sm font-bold text-[var(--dark-navy)]">From ₹{profile.serviceProfiles[0].startingPrice.toString()}</p> : null}
                    <Link href={`/professionals/${profile.id}`} className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-black text-white">View profile and request</Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[var(--border)] bg-white p-8 text-center">
              <h3 className="font-black text-[var(--dark-navy)]">No professionals are listed for this service yet</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Try another service category or check back after professionals publish an active profile for this area.</p>
              <Link href="/services" className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-[var(--border)] px-4 text-sm font-bold text-[var(--primary)]">Browse all services</Link>
            </div>
          )}
        </section>
      </div>
      <ConversionBanner title="Offer your skills in this category" description="Professionals can create an account, add service details, set their service area, and manage requests through the worker workspace." primaryHref="/register" primaryLabel="Join as a professional" secondaryHref="/how-it-works" secondaryLabel="Understand bookings" />
    </main>
  );
}
