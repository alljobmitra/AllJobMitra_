import type { Metadata } from "next";
import { BadgeCheck, BriefcaseBusiness, CalendarDays, ClipboardList, MapPin, Wallet } from "lucide-react";
import Link from "next/link";
import { ConversionBanner, FAQSection, FeatureGrid, PageHero, SectionHeading, StepList } from "@/components/public/PublicSections";
import { getServiceCategoryBySlug } from "@/config/image-assets";

export const metadata: Metadata = {
  title: "Join as a Professional | AllJobMitra",
  description: "Create a professional profile, manage service requests, and explore job opportunities with AllJobMitra.",
  alternates: { canonical: "/for-workers" },
  openGraph: { title: "Join as a Professional | AllJobMitra", description: "Build your profile and manage service work through AllJobMitra.", url: "/for-workers", type: "website" },
};

const faqs = [
  { question: "How do I join as a professional?", answer: "Create an AllJobMitra account and choose the professional-services role. Complete your profile and service details before expecting them to appear in discovery." },
  { question: "Which details should my profile include?", answer: "Add accurate skills, service categories, experience, service areas, availability, and any relevant portfolio information supported by your account." },
  { question: "Does verification guarantee new work?", answer: "No. Verification records the outcome of an account review. It does not guarantee requests, earnings, or a particular service outcome." },
  { question: "Can I also apply for jobs?", answer: "Yes. Workers can access job discovery and applications from the account area when the job seeker role is enabled for their account." },
  { question: "How are payments and earnings shown?", answer: "Payment history is shown when a transaction is recorded through the configured platform payment flow. The availability of payment options depends on setup and the booking." },
  { question: "How do I manage customer requests?", answer: "Use the worker requests and booking screens to review request details and update supported booking statuses." },
];

export default function ForWorkersPage() {
  return (
    <main>
      <PageHero
        eyebrow="For workers and professionals"
        title="Make your skills easier to find and simpler to manage"
        description="AllJobMitra gives skilled professionals a place to describe the work they do, set service areas and availability, and manage requests through a dedicated account."
        primaryHref="/register"
        primaryLabel="Create a professional account"
        secondaryHref="/how-it-works"
        secondaryLabel="See how the platform works"
        image={getServiceCategoryBySlug("construction-worker")?.image}
      />
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="A profile that explains your work" title="Give customers the details they need to choose confidently" description="A complete profile helps people understand your experience and service area before they send a request. Keep the information current and accurate." />
          <FeatureGrid items={[
            { icon: ClipboardList, title: "Skills and categories", description: "Select service categories and list the skills that accurately describe the work you accept." },
            { icon: BadgeCheck, title: "Experience and credentials", description: "Add relevant work experience and certifications. Verification status is separate and appears only after review." },
            { icon: MapPin, title: "Service area", description: "Set your city and service coverage so customers can understand where you are available to work." },
            { icon: CalendarDays, title: "Availability", description: "Update whether you are available to receive requests. Availability information is not a real-time guarantee." },
            { icon: BriefcaseBusiness, title: "Portfolio and job access", description: "Present supported portfolio details and use job discovery to explore employment alongside local service work." },
            { icon: Wallet, title: "Booking and payment history", description: "Review recorded bookings and payment activity through account screens where the relevant workflow is enabled." },
          ]} />
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Your work, organized" title="From the first request to a completed booking" description="Use clear communication and keep booking status up to date so the customer can follow progress." />
          <StepList items={[
            { title: "Build your professional profile", description: "Choose your categories, describe your experience, and add service location and contact preferences." },
            { title: "Set your working preferences", description: "Keep service coverage and availability current. Add supported service rates only when you can honor them." },
            { title: "Review incoming requests", description: "Check customer requirements and timing. Accept or decline using the available request controls." },
            { title: "Update progress and close out", description: "Move through supported booking steps, communicate changes, and review earnings or feedback where recorded." },
          ]} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-5 lg:grid-cols-[1fr_.85fr] lg:items-center lg:px-8">
          <div>
            <SectionHeading eyebrow="A reliable service profile" title="Be clear about the work you offer" description="Customers compare profiles using practical information. Clear service descriptions and realistic availability make it easier for both sides to decide whether a request is a fit." />
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {["Choose relevant categories instead of listing every trade", "Describe the kind of work you take on", "Keep your coverage area and schedule up to date", "Respond to request details before accepting a booking", "Use platform messages for booking-related coordination", "Submit verification material only through supported account flows"].map((item) => (
                <li key={item} className="rounded-xl border border-[var(--border)] bg-[#fcfbff] p-4 text-sm leading-6 text-[#51566b]">{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-[#e4e2f5] bg-[linear-gradient(145deg,#f3f2ff,#fff)] p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--primary)]">Professional workspace</p>
            <h2 className="mt-3 text-2xl font-black text-[var(--dark-navy)]">Manage essential work details in one account</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">The worker area connects profile setup, service configuration, availability, incoming booking requests, job applications, earnings records, and notifications. Which information appears depends on what you have completed and what the platform has recorded.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/worker/dashboard" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 text-sm font-extrabold text-white">Open worker dashboard</Link>
              <Link href="/worker/onboarding" className="inline-flex min-h-11 items-center rounded-xl border border-[#d8d6ed] bg-white px-4 text-sm font-extrabold text-[var(--dark-navy)]">Continue onboarding</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[980px] px-5 lg:px-8">
          <SectionHeading eyebrow="For professionals" title="Frequently asked questions" description="Practical answers about profiles, requests, and using your account." />
          <FAQSection items={faqs} />
        </div>
      </section>
      <ConversionBanner title="Put your professional profile to work" description="Create an account to add your service skills, set your coverage, and access the worker tools available to you." primaryHref="/register" primaryLabel="Join AllJobMitra" secondaryHref="/services" secondaryLabel="Browse service categories" />
    </main>
  );
}
