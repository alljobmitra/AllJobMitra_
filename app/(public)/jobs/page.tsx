import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Image from "next/image";
import { BriefcaseBusiness, MapPin, Search } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { isMissingDatabaseTableError } from "@/lib/db/errors";
import { ConversionBanner, FAQSection, FeatureGrid, PageHero, SectionHeading, StepList } from "@/components/public/PublicSections";
import { getSafeImageSource } from "@/config/image-assets";
import { SelectField, TextInput } from "@/components/ui/FormControls";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const params = await searchParams;
  const filtered = Object.values(params).some((value) => typeof value === "string" && value.trim());
  return {
    title: "Explore Jobs & Career Opportunities | AllJobMitra",
    description: "Search published job opportunities by title, location, category, job type, salary, and experience on AllJobMitra.",
    alternates: { canonical: "/jobs" },
    openGraph: { title: "Explore Jobs & Career Opportunities | AllJobMitra", description: "Find published vacancies and track applications with AllJobMitra.", url: "/jobs", type: "website" },
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

const jobTypes = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY", "FREELANCE"] as const;

const jobFaqs = [
  { question: "Are the jobs on this page real vacancies?", answer: "Listings are read from published database vacancies. If there are no matching active records, the page shows an empty state instead of sample jobs." },
  { question: "How do I apply to a job?", answer: "Open the vacancy details and use the application action. You may be asked to sign in or complete your job seeker profile." },
  { question: "Can I save a job for later?", answer: "Sign in and use the save control on a job listing or detail page when that feature is available for the vacancy." },
  { question: "How can I track my application?", answer: "Review your submitted applications from the job seeker area. Employer updates are reflected when statuses change." },
  { question: "Can I filter by pay and experience?", answer: "Yes. Use the salary floor and experience fields in search. Listings without matching salary or experience data may not meet the selected filter." },
  { question: "How do employers publish vacancies?", answer: "Employers create an account, complete their company details, and draft and publish vacancies from the employer workspace." },
];

export default function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[var(--background)]">
          <div className="mx-auto max-w-[1280px] px-5 py-12 text-sm text-[var(--muted)] lg:px-8" role="status">
            Loading job opportunities...
          </div>
        </main>
      }
    >
      <JobsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function JobsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const getParam = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const query = (getParam("q") || getParam("query")).trim().slice(0, 100);
  const location = getParam("location").trim().slice(0, 100);
  const category = getParam("category").trim().slice(0, 100);
  const selectedType = getParam("employmentType");
  const employmentType = jobTypes.find((type) => type === selectedType);
  const minSalaryRaw = getParam("minSalary");
  const minSalary = /^\d{1,9}$/.test(minSalaryRaw) ? Number(minSalaryRaw) : undefined;
  const experienceRaw = getParam("experience");
  const experience = /^\d{1,2}$/.test(experienceRaw) ? Number(experienceRaw) : undefined;

  let categories: Array<{ id: string; name: string; slug: string }> = [];
  let databaseUnavailable = false;
  let jobs: Array<{
    id: string;
    title: string;
    slug: string;
    description: string;
    city: string | null;
    state: string | null;
    employmentType: string;
    workplaceType: string;
    experienceMin: number | null;
    experienceMax: number | null;
    salaryMin: { toString(): string } | null;
    salaryMax: { toString(): string } | null;
    publishedAt: Date | null;
    company: { name: string; logoUrl: string | null; verificationStatus: string } | null;
  }> = [];

  if (process.env.DATABASE_URL) {
    try {
      categories = await prisma.jobCategory.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true },
      });
      jobs = await prisma.job.findMany({
        where: {
          status: "PUBLISHED",
          ...(category ? { category: { is: { slug: category } } } : {}),
          ...(employmentType ? { employmentType } : {}),
          ...(minSalary !== undefined ? { salaryMin: { gte: minSalary } } : {}),
          AND: [
            ...(query
              ? [{
                  OR: [
                    { title: { contains: query, mode: "insensitive" as const } },
                    { description: { contains: query, mode: "insensitive" as const } },
                    { skills: { hasSome: [query] } },
                  ],
                }]
              : []),
            ...(location
              ? [{
                  OR: [
                    { city: { contains: location, mode: "insensitive" as const } },
                    { location: { contains: location, mode: "insensitive" as const } },
                  ],
                }]
              : []),
            ...(experience !== undefined
              ? [{
                  experienceMin: { lte: experience },
                  OR: [{ experienceMax: null }, { experienceMax: { gte: experience } }],
                }]
              : []),
            { OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: new Date() } }] },
          ],
        },
        include: { company: { select: { name: true, logoUrl: true, verificationStatus: true } } },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: 30,
      });
    } catch (error) {
      if (!isMissingDatabaseTableError(error)) throw error;
      databaseUnavailable = true;
      console.error("Job marketplace tables are missing; run the pending Prisma migrations.");
    }
  }

  return (
    <main className="bg-[var(--background)]">
      <PageHero
        eyebrow="Jobs and career discovery"
        title="Find work that fits your skills and your next move"
        description="Explore current vacancies published by employers. Compare role, location, work arrangement, experience, and pay details where they are provided."
        primaryHref="#job-search"
        primaryLabel="Search jobs"
        secondaryHref="/for-employers"
        secondaryLabel="Hiring with AllJobMitra"
      />
      <div className="mx-auto max-w-[1280px] px-5 py-9 lg:px-8">
        <section id="job-search" className="scroll-mt-24 rounded-[22px] border border-[var(--lavender)] bg-white p-5 shadow-[0_12px_36px_rgba(48,36,169,.06)] lg:p-7">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Job search</p>
            <h2 className="mt-1 text-2xl font-black text-[var(--dark-navy)]">
              {query ? `Jobs matching “${query}”` : "Search published opportunities"}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{location ? `Results near ${location}. ` : ""}Use filters to narrow active listings from the platform.</p>
          </div>
          <form action="/jobs" method="get" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <TextInput
              type="search"
              name="q"
              aria-label="Job title or skills"
              leading={<Search className="h-4 w-4" aria-hidden="true" />}
              defaultValue={query}
              placeholder="Job title or skills"
            />
            <TextInput
              type="text"
              name="location"
              aria-label="City or area"
              leading={<MapPin className="h-4 w-4" aria-hidden="true" />}
              defaultValue={location}
              placeholder="City or area"
            />
            <SelectField id="job-type" name="employmentType" defaultValue={employmentType ?? ""} aria-label="Job type">
              <option value="">All job types</option>
              <option value="FULL_TIME">Full time</option>
              <option value="PART_TIME">Part time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="TEMPORARY">Temporary</option>
              <option value="FREELANCE">Freelance</option>
            </SelectField>
            <SelectField id="job-category" name="category" defaultValue={category} aria-label="Job category">
              <option value="">All categories</option>
              {categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
            </SelectField>
            <TextInput
              type="number"
              name="minSalary"
              min="0"
              step="1000"
              aria-label="Minimum salary in rupees"
              leading={<span className="text-xs font-semibold">Min. salary ₹</span>}
              defaultValue={minSalaryRaw}
              placeholder="Any"
              shellClassName="sm:col-span-1"
            />
            <TextInput
              type="number"
              name="experience"
              min="0"
              max="60"
              aria-label="Experience in years"
              leading={<span className="text-xs font-semibold">Experience</span>}
              defaultValue={experienceRaw}
              placeholder="Years"
              shellClassName="sm:col-span-1"
            />
            <button type="submit" className="min-h-12 rounded-xl bg-[var(--primary)] px-5 text-sm font-black text-white transition hover:bg-[var(--primary-dark)] sm:col-span-2 xl:col-span-2">Search vacancies</button>
          </form>
        </section>

        {databaseUnavailable && (
          <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
            Job listings are temporarily unavailable while the database is being set up. Please try again later.
          </p>
        )}

        <section className="mt-9">
          <SectionHeading eyebrow="Explore careers" title="Browse opportunities by industry" description="Category filters use the active job categories configured for the marketplace." />
          {categories.length ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {categories.map((item) => (
                <Link key={item.id} href={`/jobs?category=${item.slug}`} aria-current={category === item.slug ? "page" : undefined} className={`rounded-xl border bg-white px-4 py-4 text-sm font-bold transition ${category === item.slug ? "border-[var(--primary)] text-[var(--primary)]" : "border-[var(--border)] text-[var(--dark-navy)] hover:border-[#c5c1f6]"}`}>
                  {item.name}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-xl border border-dashed border-[var(--border)] bg-white p-5 text-sm text-[var(--muted)]">Job categories will appear here when the database has been migrated and seeded.</p>
          )}
          <Link href="/jobs?employmentType=PART_TIME" className="mt-4 inline-flex rounded-full border border-[#dfdeee] bg-white px-4 py-2 text-sm font-bold text-[var(--primary)]">Browse part-time roles</Link>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Latest opportunities</p>
              <h2 className="mt-1 text-2xl font-black text-[var(--dark-navy)]">Published vacancies</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Only current published vacancies are shown. No sample listings are used.</p>
            </div>
            <Link href="/job-seeker/dashboard" className="text-sm font-black text-[var(--primary)]">My applications →</Link>
          </div>
          {jobs.length ? (
            <div className="mt-5 grid gap-4">
              {jobs.map((job) => {
                const companyName = job.company?.name || "Employer";
                const logoSource = getSafeImageSource(job.company?.logoUrl);
                const salary = job.salaryMin || job.salaryMax
                  ? `₹${job.salaryMin?.toString() || "—"}${job.salaryMax ? `–₹${job.salaryMax.toString()}` : ""}`
                  : null;
                const experienceText = job.experienceMin !== null || job.experienceMax !== null
                  ? `${job.experienceMin ?? 0}${job.experienceMax !== null ? `–${job.experienceMax}` : "+"} yrs experience`
                  : null;
                return (
                  <article key={job.id} className="grid gap-4 rounded-2xl border border-[var(--border)] bg-white p-5 transition hover:border-[#d1cdf8] hover:shadow-[0_8px_24px_rgba(39,34,104,.06)] md:grid-cols-[1fr_auto] md:p-6">
                    <div className="min-w-0">
                      <div className="flex items-start gap-3">
                        {logoSource ? (
                          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-white">
                            <Image src={logoSource} alt={`${companyName} logo`} fill unoptimized={!logoSource.startsWith("/")} sizes="48px" className="object-contain" />
                          </span>
                        ) : (
                          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--lavender)] text-sm font-bold text-[var(--primary)]" aria-hidden="true">
                            {companyName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <h3 className="text-lg font-black text-[var(--dark-navy)]">{job.title}</h3>
                          <p className="mt-1 text-sm font-bold text-[var(--muted)]">{companyName}{job.city ? ` · ${job.city}${job.state ? `, ${job.state}` : ""}` : ""}</p>
                          {job.company?.verificationStatus === "VERIFIED" ? <span className="mt-2 inline-flex rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-black text-green-700">Verified company</span> : null}
                        </div>
                      </div>
                      <p className="mt-4 text-sm leading-6 text-[#62677b]">{job.description.length > 220 ? `${job.description.slice(0, 220).trimEnd()}…` : job.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-[var(--lavender)] px-3 py-1.5 text-xs font-black text-[var(--primary)]">{job.employmentType.replaceAll("_", " ")}</span>
                        <span className="rounded-full bg-[#f1f3f8] px-3 py-1.5 text-xs font-bold text-[#53596e]">{job.workplaceType.replaceAll("_", " ")}</span>
                        {experienceText ? <span className="rounded-full bg-[#f1f3f8] px-3 py-1.5 text-xs font-bold text-[#53596e]">{experienceText}</span> : null}
                        {salary ? <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-black text-green-800">{salary}</span> : null}
                        {job.publishedAt ? <span className="px-2 py-1.5 text-xs text-[var(--muted)]">Posted {job.publishedAt.toLocaleDateString("en-IN")}</span> : null}
                      </div>
                    </div>
                    <Link href={`/jobs/${job.slug}`} className="flex min-h-11 items-center justify-center self-center rounded-xl bg-[var(--primary)] px-5 text-sm font-black text-white md:min-w-32">View details</Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[var(--border)] bg-white px-6 py-12 text-center">
              <BriefcaseBusiness className="mx-auto h-9 w-9 text-[var(--primary)]" aria-hidden="true" />
              <h3 className="mt-3 font-black text-[var(--dark-navy)]">No published vacancies match these filters</h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">Try another keyword or location, or clear filters to see current published listings. Employers’ live vacancies appear here when available.</p>
              <Link href="/jobs" className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-[var(--border)] px-4 text-sm font-bold text-[var(--primary)]">Clear filters</Link>
            </div>
          )}
        </section>
      </div>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Job seeker benefits" title="Keep your search and applications organized" description="Build a useful profile, look for roles using specific filters, and return to the application status in your account." />
          <FeatureGrid items={[
            { title: "Search around your priorities", description: "Filter vacancies by keyword, location, category, work type, experience, and salary when the listing includes salary details." },
            { title: "Present a relevant profile", description: "Add experience, skills, education, and resume information so employers can review your application context." },
            { title: "Save roles for later", description: "Use the account save feature to keep track of vacancies you want to revisit." },
            { title: "Follow application stages", description: "Review application updates such as viewed, shortlisted, interview, selected, or rejected when recorded." },
            { title: "Prepare for conversations", description: "Keep interview details and employer communication organized through available account tools." },
            { title: "Explore different work types", description: "Browse full-time, part-time, contract, internship, temporary, and freelance opportunities." },
          ]} />
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Application process" title="A thoughtful application starts before you press Apply" description="A clear profile and a focused application make it easier for employers to understand your experience." />
          <StepList items={[
            { title: "Complete your profile", description: "Add accurate contact details, skills, experience, education, and resume information supported by your account." },
            { title: "Choose relevant openings", description: "Review responsibilities, qualifications, location, work type, and salary details where provided." },
            { title: "Apply with care", description: "Submit accurate information and confirm that the role matches your experience and availability." },
            { title: "Track the outcome", description: "Return to your applications for employer status updates and interview information." },
          ]} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[980px] px-5 lg:px-8">
          <SectionHeading eyebrow="Job seeker FAQs" title="Answers for your next job search" />
          <FAQSection items={jobFaqs} />
        </div>
      </section>
      <ConversionBanner title="Take the next step in your job search" description="Browse active job listings or create a job seeker account to build your profile and track applications." primaryHref="/register" primaryLabel="Create a job seeker account" secondaryHref="/for-employers" secondaryLabel="For employers" />
    </main>
  );
}
