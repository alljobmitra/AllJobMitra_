import type { Metadata } from "next";
import { ConversionBanner, FAQSection, FeatureGrid, PageHero, SectionHeading, StepList } from "@/components/public/PublicSections";

export const metadata: Metadata = {
  title: "How AllJobMitra Works | Services & Jobs",
  description: "Learn how customers, professionals, job seekers, and employers use AllJobMitra for service requests and hiring.",
  alternates: { canonical: "/how-it-works" },
  openGraph: { title: "How AllJobMitra Works | Services & Jobs", description: "Follow service booking and recruitment journeys on AllJobMitra.", url: "/how-it-works", type: "website" },
};

export default function HowItWorksPage() {
  return (
    <main>
      <PageHero
        eyebrow="How AllJobMitra works"
        title="Four journeys. Clear steps. One connected platform."
        description="AllJobMitra supports local service bookings and employment workflows. Each participant gets tools designed around their role, from the first search to the next recorded update."
        primaryHref="/register"
        primaryLabel="Create your account"
        secondaryHref="/contact"
        secondaryLabel="Get support"
      />
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Choose your journey" title="Start with what you came here to do" description="Browse public listings first, then sign in when you need to save, apply, request, or manage an activity." />
          <FeatureGrid items={[
            { title: "Customer", description: "Search categories and professional profiles, share service details, and follow booking updates from your account." },
            { title: "Worker", description: "Add service information, manage availability, review requests, and update ongoing booking statuses." },
            { title: "Job seeker", description: "Explore published vacancies, complete your candidate profile, submit applications, and review status changes." },
            { title: "Employer", description: "Set up a company profile, prepare job listings, review applicants, and coordinate interviews." },
          ]} />
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Service request workflow" title="How a booking moves through its lifecycle" description="Booking status shows where a request stands. Updates are made by the relevant participants through the booking workflow." />
          <StepList items={[
            { title: "Request submitted", description: "The customer selects a service and shares the work description and preferred timing. The request starts as REQUESTED." },
            { title: "Professional responds", description: "The professional reviews the details and can accept or reject. Accepted requests move through confirmation." },
            { title: "Service progresses", description: "Status updates can include CONFIRMED, ON_THE_WAY, ARRIVED, and IN_PROGRESS as the appointment proceeds." },
            { title: "Completion and feedback", description: "The booking can be marked COMPLETED. Cancellation, expiry, rejection, and dispute routes handle exceptions where applicable." },
          ]} />
          <div className="mt-5 rounded-xl border border-[#dfddf2] bg-white p-4 text-sm leading-6 text-[var(--muted)]">
            <strong className="text-[var(--dark-navy)]">Tracking note:</strong> booking statuses do not imply continuous location tracking. Real-time location sharing is only available when the relevant location permission and configured realtime service are enabled.
          </div>
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Job application workflow" title="From job discovery to an employer decision" description="Applications move through the recruiting statuses recorded by the employer and the platform." />
          <div className="mt-7 grid gap-4 lg:grid-cols-2">
            <article className="rounded-2xl border border-[var(--border)] bg-[#fcfbff] p-6">
              <h3 className="text-lg font-black text-[var(--dark-navy)]">For job seekers</h3>
              <ol className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
                <li><strong className="text-[var(--dark-navy)]">1. Prepare:</strong> add relevant skills and experience to your profile or resume.</li>
                <li><strong className="text-[var(--dark-navy)]">2. Search:</strong> filter active job listings by title, category, location, and job type.</li>
                <li><strong className="text-[var(--dark-navy)]">3. Apply:</strong> submit your application and review its status from your account.</li>
                <li><strong className="text-[var(--dark-navy)]">4. Follow up:</strong> check for employer updates such as VIEWED, SHORTLISTED, INTERVIEW, SELECTED, or REJECTED.</li>
              </ol>
            </article>
            <article className="rounded-2xl border border-[var(--border)] bg-[#fcfbff] p-6">
              <h3 className="text-lg font-black text-[var(--dark-navy)]">For employers</h3>
              <ol className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
                <li><strong className="text-[var(--dark-navy)]">1. Define:</strong> prepare a clear role, location, requirements, and employment details.</li>
                <li><strong className="text-[var(--dark-navy)]">2. Publish:</strong> publish the vacancy from the company workspace.</li>
                <li><strong className="text-[var(--dark-navy)]">3. Review:</strong> compare candidate applications against position criteria.</li>
                <li><strong className="text-[var(--dark-navy)]">4. Coordinate:</strong> record stages and use supported interview and communication tools.</li>
              </ol>
            </article>
          </div>
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Account, communication, and trust" title="Know what happens behind the scenes" description="Identity, permissions, and status matter in a marketplace where people coordinate real work." />
          <FeatureGrid columns={4} items={[
            { title: "Account setup", description: "Choose a role and complete the profile details needed for the features you want to use." },
            { title: "Verification", description: "Submit requested evidence through the account workflow. Status changes only after review." },
            { title: "Messages and notifications", description: "Receive and manage platform updates through account messaging and notification features where configured." },
            { title: "Payments and support", description: "Payment options appear when configured for a transaction. Contact support for booking, account, or payment concerns." },
          ]} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[980px] px-5 lg:px-8">
          <SectionHeading eyebrow="Quick answers" title="Before you use the marketplace" />
          <FAQSection items={[
            { question: "Do I need an account to search?", answer: "No. Public service and job listings can be browsed without signing in. Actions such as applying or managing a booking require an account." },
            { question: "Does AllJobMitra guarantee a booking or job?", answer: "No. Listings and profiles help people connect, but availability, selection, and outcomes depend on the participants." },
            { question: "Does a booking page show live worker location?", answer: "Only when the worker and customer have the relevant location features enabled and the realtime provider is configured. Otherwise the platform shows booking status only." },
            { question: "How can I raise a concern?", answer: "Use the contact page to submit a support request with the relevant category and details." },
          ]} />
        </div>
      </section>
      <ConversionBanner title="Ready to take your next step?" description="Browse services and jobs as a visitor, or create an account to use the tools designed for your role." primaryHref="/services" primaryLabel="Explore services" secondaryHref="/jobs" secondaryLabel="Find jobs" />
    </main>
  );
}
