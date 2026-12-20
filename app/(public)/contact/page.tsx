import type { Metadata } from "next";
import Link from "next/link";
import { BriefcaseBusiness, ClipboardCheck, CreditCard, ShieldQuestion, Wrench, UserRound } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { FAQSection, PageHero, SectionHeading } from "@/components/public/PublicSections";

export const metadata: Metadata = {
  title: "Contact & Support | AllJobMitra",
  description: "Contact AllJobMitra about bookings, professional accounts, job applications, employer tools, verification, payments, or disputes.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact & Support | AllJobMitra", description: "Get support for AllJobMitra accounts, bookings, jobs, and payments.", url: "/contact", type: "website" },
};

const supportAreas = [
  { icon: UserRound, title: "Customer support", text: "Questions about searching, a service request, or a booking you manage." },
  { icon: Wrench, title: "Worker support", text: "Help with your professional profile, service area, availability, or incoming requests." },
  { icon: BriefcaseBusiness, title: "Employer support", text: "Assistance with your company profile, vacancies, applicants, or recruitment tools." },
  { icon: ClipboardCheck, title: "Account and verification", text: "Questions about account access, role setup, or the status of submitted verification." },
  { icon: CreditCard, title: "Payments and refunds", text: "Help with a payment record or refund request. Do not send payment card details." },
  { icon: ShieldQuestion, title: "Disputes and complaints", text: "Report an issue with a service interaction, listing, or platform experience for review." },
];

export default function ContactPage() {
  return (
    <main>
      <PageHero
        eyebrow="Contact and support"
        title="Tell us what you need help with"
        description="Choose the topic that best describes your question. Signed-in users can create a support ticket in their account; guest delivery requires the support email integration to be configured."
        primaryHref="#contact-form"
        primaryLabel="Send a support message"
        secondaryHref="/how-it-works"
        secondaryLabel="Read how it works"
      />
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="How we can help" title="Support for the people who use the marketplace" description="Select a relevant category so your message can be routed with the right context." />
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {supportAreas.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-[var(--border)] bg-[#fcfbff] p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--lavender)] text-[var(--primary)]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <h2 className="mt-4 font-extrabold text-[var(--dark-navy)]">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="contact-form" className="scroll-mt-24 bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-5 lg:grid-cols-[.75fr_1.25fr] lg:px-8">
          <div>
            <SectionHeading eyebrow="Send a message" title="Share the details we need to help" description="Include a booking, job, or account reference when relevant. Never share passwords, card details, or sensitive identity documents." />
            <div className="mt-6 rounded-2xl border border-[#dfddf2] bg-white p-5">
              <h2 className="font-extrabold text-[var(--dark-navy)]">Other useful destinations</h2>
              <ul className="mt-3 space-y-3 text-sm">
                <li><Link className="font-bold text-[var(--primary)]" href="/customer/bookings">Customer bookings</Link></li>
                <li><Link className="font-bold text-[var(--primary)]" href="/worker/requests">Worker service requests</Link></li>
                <li><Link className="font-bold text-[var(--primary)]" href="/job-seeker/applications">Job applications</Link></li>
                <li><Link className="font-bold text-[var(--primary)]" href="/employer/applicants">Employer applicants</Link></li>
                <li><Link className="font-bold text-[var(--primary)]" href="/messages">Messages and conversations</Link></li>
              </ul>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[980px] px-5 lg:px-8">
          <SectionHeading eyebrow="Support FAQ" title="A few common support questions" />
          <FAQSection items={[
            { question: "Can I submit a message without an account?", answer: "Yes, if guest support email delivery is configured for the site. Otherwise sign in to create a support ticket in the platform, or contact the site administrator to configure guest delivery." },
            { question: "How do I ask about a booking?", answer: "Choose the customer or dispute category and include the booking reference and a concise description. Do not include private payment credentials." },
            { question: "Where can I ask about an application?", answer: "Choose the job application category and include the role title or application reference. Employers control recruitment decisions and timelines." },
            { question: "Can support change a verification result?", answer: "Support can help explain the process. Verification decisions must follow the review workflow and may require additional information." },
            { question: "How do I request help with a refund?", answer: "Choose payment or refund and include the related transaction or booking reference. Eligibility depends on the applicable terms and recorded transaction." },
            { question: "Is there a public phone number or office address?", answer: "No support phone number or office address is published here. Use the support form or authenticated support ticket flow instead." },
          ]} />
        </div>
      </section>
    </main>
  );
}
