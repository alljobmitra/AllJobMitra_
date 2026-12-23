import Link from "next/link";
import Image from "next/image";
import {
  BriefcaseBusiness,
  Building2,
  CarFront,
  ChefHat,
  CircleHelp,
  ClipboardCheck,
  Hammer,
  HeartHandshake,
  House,
  Paintbrush,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { ConversionBanner, FAQSection, FeatureGrid, SectionHeading, StepList } from "@/components/public/PublicSections";
import { imageAssets } from "@/config/image-assets";

const categoryIcons: Record<string, LucideIcon> = {
  electrician: Zap,
  plumber: Wrench,
  carpenter: Hammer,
  "ac-repair": Sparkles,
  "home-cleaning": House,
  painting: Paintbrush,
  "appliance-repair": Wrench,
  mechanic: CarFront,
  driver: CarFront,
  cook: ChefHat,
  tutor: ClipboardCheck,
  security: ShieldCheck,
  construction: House,
  masonry: Hammer,
  gardening: Sparkles,
  beauty: HeartHandshake,
};

const jobCategories = [
  ["Information Technology", "it-technology"],
  ["Sales and Marketing", "sales-marketing"],
  ["Customer Support", "customer-support"],
  ["Delivery and Logistics", "delivery-logistics"],
  ["Manufacturing", "manufacturing"],
  ["Construction", "construction"],
  ["Retail", "retail"],
  ["Hospitality", "hospitality"],
  ["Healthcare", "healthcare"],
  ["Administration", "administration"],
  ["Driving", "driving"],
  ["Skilled Trades", "skilled-labour"],
  ["Entry-Level Jobs", "unskilled-labour"],
  ["Part-Time Jobs", "employment-type-part-time"],
] as const;

export function HomepageDiscoverySections() {
  return (
    <>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading
            eyebrow="One connected marketplace"
            title="A practical platform for work, services, and business"
            description="AllJobMitra brings together local service discovery and employment tools. Choose the journey that fits what you need now, and keep the next steps in one account."
          />
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {[
              {
                icon: House,
                image: imageAssets.marketplaceSections.services,
                title: "Local Services Marketplace",
                text: "Find active service categories and browse professional profiles with the location, skills, availability, and pricing information they have added.",
                link: "/services",
                label: "Browse services",
                details: ["Search services and categories", "Review profile information", "Send a service request"],
              },
              {
                icon: BriefcaseBusiness,
                image: imageAssets.marketplaceSections.jobs,
                title: "Jobs and Career Opportunities",
                text: "Explore vacancies employers have published, compare role and workplace details, then apply and follow your application from your account.",
                link: "/jobs",
                label: "Explore jobs",
                details: ["Filter published job listings", "Save opportunities", "Track submitted applications"],
              },
              {
                icon: Building2,
                image: imageAssets.marketplaceSections.business,
                title: "Business and Recruitment Network",
                text: "Build a company presence, publish vacancies, and use employer tools to review applicants and move recruitment forward.",
                link: "/for-employers",
                label: "For employers",
                details: ["Create a company profile", "Manage vacancies", "Review candidate applications"],
              },
            ].map(({ icon: Icon, image, title, text, link, label, details }) => (
              <article key={title} className="flex flex-col rounded-2xl border border-[var(--border)] bg-[#fcfbff] p-5 sm:p-6">
                <div className="relative mb-4 aspect-[3/2] overflow-hidden rounded-xl bg-[var(--lavender)]">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(max-width: 1023px) 100vw, 400px"
                    className="object-contain"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--lavender)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-bold text-[var(--dark-navy)]">{title}</h3>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{text}</p>
                <ul className="mt-4 space-y-2">
                  {details.map((item) => <li key={item} className="flex gap-2 text-sm text-[#4f556b]"><span className="text-[var(--primary)]">•</span>{item}</li>)}
                </ul>
                <Link href={link} className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[var(--primary)]">
                  {label}<span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="How service bookings work" title="From finding a skill to finishing the job" description="A clear request gives customers and professionals the details they need to agree on the service and its next steps." />
          <StepList items={[
            { title: "Choose a service and location", description: "Search a category and add the area where the work is needed so you can review relevant profiles." },
            { title: "Compare professional profiles", description: "Check stated skills, service area, availability, verification status, and any published price details." },
            { title: "Send a service request", description: "Share the work description and preferred timing. The professional can review and respond to the request." },
            { title: "Follow booking progress", description: "See booking status updates in your account and complete the service with feedback when it is finished." },
          ]} />
        </div>
      </section>

      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Jobs by industry" title="Explore the kind of work that fits your next step" description="Start with a field or work arrangement, then review live vacancies and their employer-provided details." />
          <div className="mt-7 flex flex-wrap gap-2.5">
            {jobCategories.map(([name, slug]) => (
              <Link key={slug} href={slug === "employment-type-part-time" ? "/jobs?employmentType=PART_TIME" : `/jobs?category=${slug}`} className="rounded-full border border-[#dfdeee] bg-white px-4 py-2.5 text-sm font-bold text-[#454b60] transition hover:border-[#bdb8f5] hover:text-[var(--primary)]">
                {name}
              </Link>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}

export function HomepageCategorySection() {
  return (
    <section className="bg-[var(--background)] py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <SectionHeading
          eyebrow="Popular service categories"
          title="Find help for the work in front of you"
          description="Browse a trade or service to narrow the marketplace. Results depend on active service categories and professional profiles available in the platform."
        />
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {imageAssets.serviceCategories.map((category) => {
            const Icon = categoryIcons[category.id] ?? Wrench;
            return (
              <Link
                key={category.id}
                href={`/services?category=${category.slug}`}
                className="group overflow-hidden rounded-xl border border-[var(--border)] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#c9c4ff] hover:shadow-[0_8px_24px_rgba(54,48,128,.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-[#f0eff7]">
                  <Image
                    src={category.image.src}
                    alt={category.image.alt}
                    width={category.image.width}
                    height={category.image.height}
                    sizes="(max-width: 639px) 48vw, (max-width: 1023px) 31vw, 23vw"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-2 bottom-2 grid h-8 w-8 place-items-center rounded-full border border-white/80 bg-white/95 text-[var(--primary)] shadow-sm">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="p-3 sm:p-4">
                  <h3 className="text-sm leading-5 font-bold text-[var(--dark-navy)]">{category.name}</h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{category.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomepageTrustSections() {
  return (
    <>
      <section className="bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Built for every participant" title="Your next step depends on your role" description="Use a dedicated account journey for finding help, offering a skill, looking for work, or hiring." />
          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { title: "For customers", description: "Find service categories, compare registered professional profiles, and manage requests from your customer account.", href: "/services", cta: "Find a service", icon: House },
              { title: "For workers", description: "Present your skills, service area, schedule, and experience while managing customer requests and job applications.", href: "/for-workers", cta: "Join as a professional", icon: Wrench },
              { title: "For job seekers", description: "Complete your profile, explore current vacancies, save roles, and follow application updates.", href: "/jobs", cta: "Find a job", icon: BriefcaseBusiness },
              { title: "For employers", description: "Set up a company profile, publish openings, and organize candidate review with recruitment tools.", href: "/for-employers", cta: "Hire with AllJobMitra", icon: Users },
            ].map(({ title, description, href, cta, icon: Icon }) => (
              <article key={title} className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_5px_18px_rgba(24,28,63,.035)]">
                <Icon className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
                <h3 className="mt-4 text-base font-black text-[var(--dark-navy)]">{title}</h3>
                <p className="mt-2 min-h-[72px] text-sm leading-6 text-[var(--muted)]">{description}</p>
                <Link href={href} className="mt-3 inline-flex items-center gap-2 text-sm font-extrabold text-[var(--primary)]">{cta}<span aria-hidden="true">→</span></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--background)] py-10 sm:py-12">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Why AllJobMitra" title="Useful information at every decision point" description="The marketplace is designed to help people move from discovery to a managed next step without overstating what a profile or listing can guarantee." />
          <FeatureGrid items={[
            { title: "Location-aware discovery", description: "Search listings and profiles by the location information users and employers provide." },
            { title: "Detailed professional profiles", description: "Review stated skills, experience, service areas, availability, and completed verification status." },
            { title: "Booking management", description: "Follow requests and booking status changes through the customer and professional journeys." },
            { title: "Job application tracking", description: "Review submitted applications and status updates through the job seeker account." },
            { title: "Employer recruitment tools", description: "Publish vacancies and manage applicant stages through employer-facing workflows." },
            { title: "Account and support tools", description: "Manage account settings and contact platform support for help with a marketplace issue." },
          ]} />
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Four journeys, one marketplace" title="Understand the steps before you begin" description="The same platform supports independent workflows for service customers, professionals, job seekers, and employers." />
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {[
              { title: "Customer → professional", body: "A customer finds an available service profile, sends a request with the work details, and follows the professional’s response and booking updates." },
              { title: "Professional → service request", body: "A worker completes profile and service details, sets availability, then reviews incoming requests and updates their status." },
              { title: "Job seeker → employer", body: "A candidate finds a published role, submits an application, and follows its status from the job seeker area." },
              { title: "Employer → candidate", body: "An employer publishes a vacancy, reviews applications, and updates candidates as recruitment progresses." },
            ].map(({ title, body }) => (
              <article key={title} className="rounded-2xl border border-[var(--border)] bg-[#fcfbff] p-5">
                <h3 className="font-black text-[var(--dark-navy)]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Trust and safety" title="Clear signals, careful decisions" description="AllJobMitra provides account and marketplace workflows; users should still review each listing and make informed decisions before booking, sharing information, or accepting work." />
          <FeatureGrid columns={4} items={[
            { title: "Verification status", description: "A verified label indicates that the platform’s verification workflow has recorded a completed review. It is not a guarantee of service quality." },
            { title: "Booking transparency", description: "Review request details and status updates in the platform rather than relying on unsupported live-tracking claims." },
            { title: "Privacy and security", description: "Use account controls and share personal details only when needed to arrange a service or recruitment conversation." },
            { title: "Report and get support", description: "Raise a support request if a booking, listing, or interaction needs platform assistance." },
          ]} />
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-[900px] px-5 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--lavender)] text-[var(--primary)]"><CircleHelp className="h-6 w-6" aria-hidden="true" /></span>
          <h2 className="mt-4 text-2xl font-black text-[var(--dark-navy)]">Reviews are based on completed experiences</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">AllJobMitra does not display invented testimonials. Customers can leave feedback through the booking workflow when available, and published review information should be read in context alongside the professional’s profile.</p>
          <Link href="/how-it-works" className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-[var(--primary)]">How feedback works <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1000px] px-5 lg:px-8">
          <SectionHeading eyebrow="Frequently asked questions" title="A few things to know before getting started" align="center" />
          <FAQSection items={[
            { question: "Can I browse services without creating an account?", answer: "Yes. You can explore service categories and public professional profiles. An account is needed for request and booking features that require a customer identity." },
            { question: "How do I know if a professional is verified?", answer: "Look for the verification status shown on the profile. A verified status reflects a completed platform review, not a guarantee about a particular service." },
            { question: "Can I apply for jobs from AllJobMitra?", answer: "You can review published vacancies and use the job application flow. Sign in or create a job seeker account when prompted to submit and track an application." },
            { question: "Are the vacancies and service listings real?", answer: "Public listings are sourced from platform records. If no matching active listing exists, the page displays an empty state rather than a sample vacancy or professional." },
            { question: "How are payments handled?", answer: "Payment and refund options depend on the booking and enabled payment configuration. Review the amount and terms presented before confirming a transaction." },
            { question: "Where can I get help with a booking or application?", answer: "Use the Contact & Support page to select an issue category and send a support request. Signed-in users can also manage their support interactions from their account." },
          ]} />
        </div>
      </section>

      <ConversionBanner
        title="Post a Service Requirement or Job Vacancy"
        description="Connect with skilled professionals and discover the right talent for your business."
        primaryHref="/register"
        primaryLabel="Post Now"
        secondaryHref="/for-employers"
        secondaryLabel="For employers"
      />
    </>
  );
}
