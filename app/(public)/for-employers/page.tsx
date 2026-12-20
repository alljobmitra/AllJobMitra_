import type { Metadata } from "next";
import { BarChart3, Building2, ClipboardList, FileSearch, MessageSquareText, UserRoundCheck } from "lucide-react";
import Link from "next/link";
import { ConversionBanner, FAQSection, FeatureGrid, PageHero, SectionHeading, StepList } from "@/components/public/PublicSections";
import { imageAssets } from "@/config/image-assets";

export const metadata: Metadata = {
  title: "Hire Talent & Manage Recruitment | AllJobMitra",
  description: "Create a company profile, publish vacancies, and manage candidate applications with AllJobMitra employer tools.",
  alternates: { canonical: "/for-employers" },
  openGraph: { title: "Hire Talent & Manage Recruitment | AllJobMitra", description: "Employer tools for job publishing and candidate review.", url: "/for-employers", type: "website" },
};

const faqs = [
  { question: "How can my business start hiring?", answer: "Create an AllJobMitra account with the employer role, complete the company profile, and use the employer workspace to draft a vacancy." },
  { question: "Can I edit a vacancy after creating it?", answer: "Draft vacancies can be managed from the employer jobs area. Published listing changes depend on the status and the controls available for that vacancy." },
  { question: "How do I review applicants?", answer: "Open the relevant job in the employer workspace to review received applications and update supported application statuses." },
  { question: "Are candidates automatically screened?", answer: "The platform provides application and profile information for employer review. Employers remain responsible for their selection criteria and hiring decisions." },
  { question: "Are subscriptions or hiring fees required?", answer: "Pricing is not stated here because commercial terms depend on the current configured plans. Review any plan and charge details shown in the account before purchasing." },
  { question: "How does employer verification work?", answer: "Submit the requested company information through the employer verification workflow. A verified status is shown only after the platform review is complete." },
];

export default function ForEmployersPage() {
  return (
    <main>
      <PageHero
        eyebrow="For employers and businesses"
        title="Bring your hiring workflow closer to the people you need"
        description="Build your company presence, publish clear job openings, and organize applicant review through AllJobMitra’s employer tools."
        primaryHref="/register"
        primaryLabel="Create an employer account"
        secondaryHref="/jobs"
        secondaryLabel="Explore published jobs"
        image={imageAssets.marketplaceHero}
      />
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Recruitment workspace" title="A practical path from vacancy details to candidate review" description="Set expectations clearly and keep hiring work connected to the job listing and its applications." />
          <FeatureGrid items={[
            { icon: Building2, title: "Company profile", description: "Present your organization with profile information that candidates can use to understand the role and workplace." },
            { icon: ClipboardList, title: "Structured vacancy details", description: "Describe responsibilities, requirements, location, employment type, experience, and compensation when those details are available." },
            { icon: FileSearch, title: "Applicant review", description: "Open applications attached to your published jobs and review candidate information within the employer workspace." },
            { icon: UserRoundCheck, title: "Shortlisting workflow", description: "Update candidate application stages using the statuses supported by the recruitment workflow." },
            { icon: MessageSquareText, title: "Recruitment communication", description: "Use available conversation and interview tools to coordinate next steps with candidates." },
            { icon: BarChart3, title: "Recruitment overview", description: "Review recorded job and application activity in employer analytics where data is available." },
          ]} />
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Hiring workflow" title="Turn a role description into an organized hiring process" description="Accurate requirements help applicants assess fit and help your team review candidates consistently." />
          <StepList items={[
            { title: "Set up your business", description: "Create your employer account and complete the company profile and any requested verification." },
            { title: "Write a clear vacancy", description: "Add the job title, category, location, work arrangement, responsibilities, requirements, and application deadline." },
            { title: "Publish and receive applications", description: "Review the vacancy before publishing. Applicants can apply through the platform while the role remains active." },
            { title: "Review and coordinate", description: "Compare applications against your requirements, update status, and schedule interviews through supported tools." },
          ]} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-5 lg:grid-cols-2 lg:px-8">
          <article className="rounded-2xl border border-[var(--border)] bg-[#fcfbff] p-6">
            <h2 className="text-xl font-black text-[var(--dark-navy)]">Help candidates understand the role</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">Use specific details in the job description: daily responsibilities, required skills, schedule, work location, employment type, experience range, and pay information when confirmed. Avoid including requirements that are not essential to the work.</p>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-[#50566a]">
              <li>• Use an accurate title and category.</li>
              <li>• Separate required qualifications from preferred experience.</li>
              <li>• Keep application deadlines and openings current.</li>
            </ul>
          </article>
          <article className="rounded-2xl border border-[var(--border)] bg-[#fcfbff] p-6">
            <h2 className="text-xl font-black text-[var(--dark-navy)]">Keep candidate decisions accountable</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">Use consistent criteria relevant to the position, protect candidate information, and update application status as decisions are made. Platform tools support organization; your hiring team remains accountable for evaluation and communication.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/employer/dashboard" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 text-sm font-extrabold text-white">Employer dashboard</Link>
              <Link href="/employer/jobs/create" className="inline-flex min-h-11 items-center rounded-xl border border-[#d8d6ed] bg-white px-4 text-sm font-extrabold text-[var(--dark-navy)]">Post a vacancy</Link>
            </div>
          </article>
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[980px] px-5 lg:px-8">
          <SectionHeading eyebrow="For hiring teams" title="Frequently asked questions" />
          <FAQSection items={faqs} />
        </div>
      </section>
      <ConversionBanner title="Make your next role easier to manage" description="Register as an employer to set up your company profile, create job drafts, and manage candidate applications from your workspace." primaryHref="/register" primaryLabel="Get started as an employer" secondaryHref="/how-it-works" secondaryLabel="See the hiring process" />
    </main>
  );
}
