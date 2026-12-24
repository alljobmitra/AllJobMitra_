import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, MapPin, Star } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSafeImageSource } from "@/config/image-assets";
import type { VerificationStatus } from "@prisma/client";

type ProfessionalSummary = {
  id: string;
  name: string;
  image: string | null;
  profession: string;
  city: string | null;
  verificationStatus: VerificationStatus;
  rating: number | null;
  reviewCount: number;
  startingPrice: { toString(): string } | null;
};

type JobSummary = {
  id: string;
  title: string;
  slug: string;
  city: string | null;
  employmentType: string;
  publishedAt: Date | null;
  salaryMin: { toString(): string } | null;
  salaryMax: { toString(): string } | null;
  company: { name: string; logoUrl: string | null } | null;
  employer: { companyName: string | null } | null;
};

function logMarketplaceQueryFailure(query: "professionals" | "jobs", error: unknown) {
  const errorCode =
    error instanceof Error && "code" in error && typeof error.code === "string" ? error.code : undefined;
  console.error("Homepage marketplace query failed", {
    query,
    errorName: error instanceof Error ? error.name : "UnknownError",
    errorCode,
  });
}

function ImageOrInitials({
  source,
  name,
  alt,
  className,
  fit = "cover",
}: {
  source: string | null;
  name: string;
  alt: string;
  className: string;
  fit?: "cover" | "contain";
}) {
  const imageSource = getSafeImageSource(source);
  if (!imageSource) {
    return <span className={`${className} grid place-items-center bg-[var(--lavender)] text-sm font-bold text-[var(--primary)]`} aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>;
  }
  return (
    <span className={`relative ${className}`}>
      <Image
        src={imageSource}
        alt={alt}
        fill
        unoptimized={!imageSource.startsWith("/")}
        sizes="48px"
        className={fit === "cover" ? "object-cover" : "object-contain"}
      />
    </span>
  );
}

export async function MarketplaceSections() {
  let professionals: ProfessionalSummary[] = [];
  let jobs: JobSummary[] = [];

  if (process.env.DATABASE_URL) {
    await connection();
    const [profilesResult, jobsResult] = await Promise.allSettled([
      prisma.workerProfile.findMany({
        where: { availabilityStatus: "AVAILABLE", serviceProfiles: { some: { isActive: true } } },
        include: {
          user: { select: { name: true, image: true } },
          serviceProfiles: { where: { isActive: true }, take: 1, include: { service: { select: { name: true } } } },
          locations: { orderBy: { locationUpdatedAt: "desc" }, take: 1 },
          reviews: { select: { rating: true } },
        },
        take: 4,
      }),
      prisma.job.findMany({
        where: {
          status: "PUBLISHED",
          OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: new Date() } }],
        },
        include: { company: { select: { name: true, logoUrl: true } }, employer: { select: { companyName: true } } },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: 4,
      }),
    ]);
    if (profilesResult.status === "fulfilled") {
      professionals = profilesResult.value.map((profile) => ({
        id: profile.id,
        name: profile.user.name || "Professional",
        image: profile.user.image,
        profession: profile.serviceProfiles[0]?.service.name || profile.profession || "Professional",
        city: profile.locations[0]?.city || profile.city || null,
        verificationStatus: profile.verificationStatus,
        rating: profile.reviews.length
          ? profile.reviews.reduce((sum, review) => sum + review.rating, 0) / profile.reviews.length
          : null,
        reviewCount: profile.reviews.length,
        startingPrice: profile.serviceProfiles[0]?.startingPrice ?? null,
      }));
    } else {
      logMarketplaceQueryFailure("professionals", profilesResult.reason);
    }

    if (jobsResult.status === "fulfilled") {
      jobs = jobsResult.value;
    } else {
      logMarketplaceQueryFailure("jobs", jobsResult.reason);
    }
  }

  return (
    <section className="bg-[var(--background)] py-10 sm:py-12">
      <div className="mx-auto grid max-w-[1280px] gap-5 px-5 lg:grid-cols-2 lg:px-8">
        <section className="min-w-0 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[var(--dark-navy)]">Nearby Services</h2>
              <p className="mt-1 text-sm leading-5 text-[var(--muted)]">Discover skilled professionals available in your area.</p>
            </div>
            <Link href="/services" className="inline-flex shrink-0 items-center gap-1 pt-1 text-xs font-bold text-[var(--primary)] sm:text-sm">
              All services <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {professionals.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {professionals.map((profile) => (
                <article key={profile.id} className="min-w-0 rounded-xl border border-[#ebeaf2] p-3.5">
                  <div className="flex items-center gap-3">
                    <ImageOrInitials
                      source={profile.image}
                      name={profile.name}
                      alt={`${profile.name} profile photo`}
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-full"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[var(--dark-navy)]">{profile.name}</h3>
                      <p className="truncate text-xs text-[var(--muted)]">{profile.profession}</p>
                      {profile.city ? (
                        <p className="mt-1 flex min-w-0 items-center gap-1 text-xs text-[var(--muted)]">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{profile.city}</span>
                        </p>
                      ) : null}
                    </div>
                    {profile.verificationStatus === "VERIFIED" ? (
                      <span className="ml-auto shrink-0 rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">Verified</span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#f0eff5] pt-3">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--dark-navy)]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {profile.rating === null ? "New" : profile.rating.toFixed(1)}
                      {profile.reviewCount > 0 ? ` (${profile.reviewCount})` : ""}
                    </span>
                    <span className="text-xs font-medium text-green-700">Available</span>
                    {profile.startingPrice ? <span className="text-xs font-bold text-[var(--dark-navy)]">From ₹{profile.startingPrice.toString()}</span> : null}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link href={`/professionals/${profile.id}`} className="flex min-h-9 items-center justify-center rounded-lg border border-[var(--border)] px-2 text-xs font-semibold text-[var(--dark-navy)] transition hover:bg-[#faf9ff]">
                      View profile
                    </Link>
                    <Link href={`/professionals/${profile.id}#service-request`} className="flex min-h-9 items-center justify-center rounded-lg bg-[var(--primary)] px-2 text-xs font-semibold text-white transition hover:bg-[var(--primary-dark)]">
                      Book now
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid min-h-[190px] place-items-center rounded-xl border border-dashed border-[#d9dae7] bg-[#fbfaff] px-5 text-center">
              <div>
                <BriefcaseBusiness className="mx-auto h-7 w-7 text-[var(--primary)]" aria-hidden="true" />
                <h3 className="mt-2 text-sm font-bold text-[var(--dark-navy)]">No matching professionals right now</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Available professionals will appear here when matching profiles are active.</p>
              </div>
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[var(--dark-navy)]">Latest Job Opportunities</h2>
              <p className="mt-1 text-sm leading-5 text-[var(--muted)]">Discover opportunities that match your skills.</p>
            </div>
            <Link href="/jobs" className="inline-flex shrink-0 items-center gap-1 pt-1 text-xs font-bold text-[var(--primary)] sm:text-sm">
              All jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {jobs.length ? (
            <div className="space-y-2.5">
              {jobs.map((job) => {
                const companyName = job.company?.name || job.employer?.companyName || "Employer";
                const salary = job.salaryMin || job.salaryMax
                  ? `₹${job.salaryMin ? Number(job.salaryMin).toLocaleString("en-IN") : "—"}${job.salaryMax ? `–₹${Number(job.salaryMax).toLocaleString("en-IN")}` : ""}`
                  : null;
                const listingMeta = [
                  salary,
                  job.publishedAt ? `Posted ${job.publishedAt.toLocaleDateString("en-IN")}` : null,
                ].filter((item): item is string => item !== null).join(" · ");
                return (
                  <article key={job.id} className="grid min-w-0 grid-cols-[44px_minmax(0,1fr)] items-center gap-3 rounded-xl border border-[#ebeaf2] p-3 sm:grid-cols-[44px_minmax(0,1fr)_auto]">
                    <ImageOrInitials
                      source={job.company?.logoUrl ?? null}
                      name={companyName}
                      alt={`${companyName} logo`}
                      className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#f0eff5] bg-white"
                      fit="contain"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[var(--dark-navy)]">{job.title}</h3>
                      <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                        {companyName}{job.city ? ` · ${job.city}` : ""} · {job.employmentType.replaceAll("_", " ")}
                      </p>
                      {listingMeta ? <p className="mt-1 truncate text-xs text-[var(--muted)]">{listingMeta}</p> : null}
                    </div>
                    <Link href={`/jobs/${job.slug}`} className="col-span-2 flex min-h-9 items-center justify-center justify-self-end rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold text-white transition hover:bg-[var(--primary-dark)] sm:col-span-1">
                      Apply now
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid min-h-[190px] place-items-center rounded-xl border border-dashed border-[#d9dae7] bg-[#fbfaff] px-5 text-center">
              <div>
                <BriefcaseBusiness className="mx-auto h-7 w-7 text-[var(--primary)]" aria-hidden="true" />
                <h3 className="mt-2 text-sm font-bold text-[var(--dark-navy)]">No published jobs yet</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Current vacancies will appear here when employers publish them.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
