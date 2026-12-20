import type { Metadata } from "next";
import Link from "next/link";
import { Building2, HeartHandshake, MapPin, ShieldCheck, Users, BriefcaseBusiness } from "lucide-react";
import { ConversionBanner, FeatureGrid, PageHero, SectionHeading } from "@/components/public/PublicSections";
import { imageAssets } from "@/config/image-assets";

export const metadata: Metadata = {
  title: "About AllJobMitra | Our Platform and Mission",
  description: "Learn how AllJobMitra connects local service discovery, skilled professionals, job seekers, and employers.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About AllJobMitra | Our Platform and Mission", description: "The purpose and approach behind the AllJobMitra marketplace.", url: "/about", type: "website" },
};

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About AllJobMitra"
        title="A more connected way to find services and move work forward"
        description="AllJobMitra is a marketplace platform designed to bring local service discovery and employment workflows into one connected experience for customers, professionals, job seekers, and businesses."
        primaryHref="/how-it-works"
        primaryLabel="See how it works"
        secondaryHref="/contact"
        secondaryLabel="Contact the team"
        image={imageAssets.marketplaceHero}
      />
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-5 lg:grid-cols-[.8fr_1.2fr] lg:items-start lg:px-8">
          <div>
            <SectionHeading eyebrow="Our vision" title="Useful connections should be easier to make" />
            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">People need dependable ways to discover local expertise and work. We envision a digital marketplace where customers can understand the professionals available to them, workers can describe their skills, and employers can reach candidates through a clearer hiring process.</p>
          </div>
          <div className="rounded-3xl border border-[#e4e2f5] bg-[linear-gradient(130deg,#f3f2ff,#fff)] p-6 sm:p-8">
            <h2 className="text-xl font-black text-[var(--dark-navy)]">Our mission</h2>
            <p className="mt-3 text-base leading-7 text-[#53596e]">Build practical tools that help people discover services, present professional skills, find employment, and organize recruitment—while making the information and status of each interaction easier to follow.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { label: "Discover", text: "Find categories, profiles, and vacancies." },
                { label: "Connect", text: "Share a request or apply to a role." },
                { label: "Manage", text: "Follow activity from a role-based account." },
              ].map(({ label, text }) => <div key={label} className="rounded-xl border border-white bg-white/80 p-4"><h3 className="font-extrabold text-[var(--primary)]">{label}</h3><p className="mt-1 text-xs leading-5 text-[var(--muted)]">{text}</p></div>)}
            </div>
          </div>
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="The problem we address" title="Fragmented discovery makes everyday decisions harder" description="Service discovery and employment often happen across disconnected directories, messages, and application systems. People can struggle to compare relevant details, know what happens next, and keep track of their activity." />
          <FeatureGrid items={[
            { icon: MapPin, title: "Local work is difficult to discover", description: "Customers need location-aware ways to find relevant trades and understand a professional’s stated service coverage." },
            { icon: Users, title: "Skills need a clear presentation", description: "Workers benefit from profiles that organize skills, experience, availability, service areas, and supported credentials." },
            { icon: BriefcaseBusiness, title: "Job search can become fragmented", description: "Candidates need useful role details and a place to review their applications and status changes." },
            { icon: Building2, title: "Hiring needs a manageable workflow", description: "Employers need tools to describe vacancies, review applicants, and coordinate recruitment steps." },
          ]} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="One marketplace, several needs" title="Designed around the people doing the work" description="Different users have different tasks. AllJobMitra keeps their workflows distinct while providing one shared place to make useful connections." />
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              { title: "Customer experience", body: "Search categories and professional profiles, review the details available, send a service request, and follow booking updates from a customer account.", href: "/services", cta: "Find a service" },
              { title: "Professional empowerment", body: "Create a profile for your skills, configure service areas and availability, respond to requests, and access job and earnings tools supported by your account.", href: "/for-workers", cta: "Join as a professional" },
              { title: "Employer and business value", body: "Represent your company, publish job opportunities, review applications, and use recruitment workflows to coordinate hiring.", href: "/for-employers", cta: "Explore hiring tools" },
            ].map(({ title, body, href, cta }) => (
              <article key={title} className="flex flex-col rounded-2xl border border-[var(--border)] bg-white p-6">
                <h3 className="text-lg font-black text-[var(--dark-navy)]">{title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-[var(--muted)]">{body}</p>
                <Link href={href} className="mt-5 text-sm font-extrabold text-[var(--primary)]">{cta} →</Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-[var(--background)] py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <SectionHeading eyebrow="Technology and responsibility" title="Build for clarity, keep claims grounded" description="AllJobMitra uses role-based experiences and platform records to support discovery and coordination. The platform should make it clear which information is user-provided, which statuses are recorded, and where a feature depends on configuration." />
          <FeatureGrid columns={4} items={[
            { icon: MapPin, title: "Location context", description: "Use location details supplied by users and listings to help narrow discovery." },
            { icon: ShieldCheck, title: "Verification with context", description: "A completed verification status is a platform review signal, not a guarantee of conduct or outcome." },
            { icon: HeartHandshake, title: "Respectful interaction", description: "Support clear expectations, appropriate communication, and fair use of marketplace tools." },
            { icon: Building2, title: "Accountable platform", description: "Provide support and moderation workflows for issues that need platform attention." },
          ]} />
        </div>
      </section>
      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-[900px] px-5 text-center">
          <SectionHeading eyebrow="Long-term direction" title="Make the next step clearer for more people" align="center" />
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">Our focus is to improve the quality of discovery, strengthen the tools people use to manage service and recruitment workflows, and make platform information easier to understand. We do not claim a particular scale, history, partnership, or outcome; the platform’s value should be demonstrated through useful experiences and dependable operations.</p>
        </div>
      </section>
      <ConversionBanner title="Explore the AllJobMitra marketplace" description="Find a professional, discover a job, learn about the platform, or get in touch with support." primaryHref="/services" primaryLabel="Explore services" secondaryHref="/jobs" secondaryLabel="Browse jobs" />
    </main>
  );
}
