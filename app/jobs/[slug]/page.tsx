import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MapPin, BriefcaseBusiness, CalendarDays, GraduationCap } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { JobActions } from "@/components/jobs/JobActions";
import { getSafeImageSource } from "@/config/image-assets";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, cleanDescription } from "@/lib/seo";

type JobDetailsProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: JobDetailsProps): Promise<Metadata> {
  const { slug } = await params;
  const job = process.env.DATABASE_URL
    ? await prisma.job.findFirst({
        where: { slug, status: "PUBLISHED" },
        select: { title: true, description: true, city: true, company: { select: { name: true } } },
      })
    : null;
  if (!job) return { title: "Job details | AllJobMitra", robots: { index: false, follow: true } };
  const description = cleanDescription(job.description);
  return {
    title: `${job.title} at ${job.company?.name || "Employer"} | AllJobMitra`,
    description,
    alternates: { canonical: `/jobs/${slug}` },
    openGraph: { title: `${job.title} | AllJobMitra`, description, url: `/jobs/${slug}`, type: "website" },
  };
}

export default async function JobDetailsPage({ params }: JobDetailsProps) {
  const { slug } = await params;
  const job = process.env.DATABASE_URL
    ? await prisma.job.findFirst({
        where: {
          slug,
          status: "PUBLISHED",
          OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: new Date() } }],
        },
        include: { company: true, category: true },
      })
    : null;

  if (!job)
    return (
      <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-16 lg:px-8">
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
          <h1 className="text-2xl font-black text-[var(--dark-navy)]">Job not found</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">This vacancy may be closed, unpublished, expired, or unavailable.</p>
          <Link href="/jobs" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-5 text-sm font-black text-white">Browse published jobs</Link>
        </div>
      </main>
    );

  const salary = job.salaryMin || job.salaryMax
    ? `₹${job.salaryMin?.toString() || "—"}${job.salaryMax ? `–₹${job.salaryMax.toString()}` : ""}`
    : null;
  const experience = job.experienceMin !== null || job.experienceMax !== null
    ? `${job.experienceMin ?? 0}${job.experienceMax !== null ? `–${job.experienceMax}` : "+"} years`
    : null;
  const companyLogo = getSafeImageSource(job.company?.logoUrl);

  const jobPosting = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.publishedAt?.toISOString(),
    validThrough: job.applicationDeadline?.toISOString(),
    employmentType: job.employmentType.replaceAll("_", "-"),
    hiringOrganization: {
      "@type": "Organization",
      name: job.company?.name || "Employer",
      ...(companyLogo ? { logo: absoluteUrl(companyLogo) } : {}),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.city || undefined,
        addressRegion: job.state || undefined,
        addressCountry: "IN",
      },
    },
  };

  return (
    <main className="min-h-[70vh] bg-[var(--background)]">
      <JsonLd data={jobPosting} />
      <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-[var(--muted)]">
          <Link href="/jobs" className="font-bold text-[var(--primary)]">Jobs</Link><span className="px-2">/</span>{job.category.name}
        </nav>
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <article className="rounded-[24px] border border-[var(--lavender)] bg-white p-6 sm:p-8">
            <p className="text-xs font-black text-[var(--primary)]">{job.category.name}</p>
            <h1 className="mt-2 text-3xl font-black text-[var(--dark-navy)] sm:text-4xl">{job.title}</h1>
            <p className="mt-3 flex items-center gap-2 text-sm font-bold text-[var(--muted)]">
              <MapPin className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
              {job.city || job.location || "Location not specified"}{job.state ? `, ${job.state}` : ""}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-[var(--lavender)] px-3 py-1.5 text-xs font-black text-[var(--primary)]">{job.employmentType.replaceAll("_", " ")}</span>
              <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-black text-green-700">{job.workplaceType.replaceAll("_", " ")}</span>
              {salary ? <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800">{salary}</span> : null}
            </div>
            <section className="mt-8">
              <h2 className="font-black text-[var(--dark-navy)]">Job description</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--muted)]">{job.description}</p>
            </section>
            {job.responsibilities ? <section className="mt-7"><h2 className="font-black text-[var(--dark-navy)]">Responsibilities</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--muted)]">{job.responsibilities}</p></section> : null}
            <section className="mt-7">
              <h2 className="font-black text-[var(--dark-navy)]">Requirements</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--muted)]">{job.requirements || job.qualifications || "No additional requirements provided."}</p>
            </section>
            {job.skills.length ? (
              <section className="mt-7">
                <h2 className="font-black text-[var(--dark-navy)]">Skills</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {job.skills.map((skill) => <li key={skill} className="rounded-full bg-[#f1f3f8] px-3 py-1.5 text-xs font-bold text-[#53596e]">{skill}</li>)}
                </ul>
              </section>
            ) : null}
          </article>
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[var(--lavender)] bg-white p-5">
              <p className="text-xs font-black text-[var(--primary)]">COMPANY</p>
              <div className="mt-2 flex items-center gap-3">
                {companyLogo ? (
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-white">
                    <Image src={companyLogo} alt={`${job.company?.name || "Employer"} logo`} fill unoptimized={!companyLogo.startsWith("/")} sizes="48px" className="object-contain" />
                  </span>
                ) : null}
                <h2 className="text-lg font-bold text-[var(--dark-navy)]">{job.company?.name || "Employer"}</h2>
              </div>
              {job.company?.verificationStatus === "VERIFIED" ? <p className="mt-2 text-xs font-black text-[var(--success)]">Verified company</p> : null}
              <div className="mt-5"><JobActions jobId={job.id} jobPath={`/jobs/${job.slug}`} /></div>
            </div>
            <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-white p-5 text-sm text-[var(--muted)]">
              <p className="flex items-center gap-2"><BriefcaseBusiness className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />{job.openings} opening{job.openings === 1 ? "" : "s"}</p>
              {experience ? <p className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />{experience} experience</p> : null}
              {job.applicationDeadline ? <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />Apply before {job.applicationDeadline.toLocaleDateString("en-IN")}</p> : null}
              {job.publishedAt ? <p>Posted {job.publishedAt.toLocaleDateString("en-IN")}</p> : null}
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-white p-5">
              <p className="text-sm leading-6 text-[var(--muted)]">Review the employer’s requirements and role details carefully. Your application status can be followed from your job seeker account.</p>
              <Link href="/job-seeker/applications" className="mt-3 inline-flex text-sm font-bold text-[var(--primary)]">View my applications →</Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
