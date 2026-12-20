import type { Metadata } from "next";
import { notFound } from "next/navigation";

const policies: Record<string, { title: string; summary: string }> = {
  terms: { title: "Terms and Conditions", summary: "Rules governing use of AllJobMitra services, accounts, listings and transactions." },
  privacy: { title: "Privacy Policy", summary: "How AllJobMitra collects, uses, retains and protects personal information." },
  cookies: { title: "Cookie Policy", summary: "Information about essential, preference and analytics technologies used on AllJobMitra." },
  refunds: { title: "Cancellation and Refund Policy", summary: "Cancellation handling and refund eligibility for marketplace bookings and payments." },
  disputes: { title: "Dispute Resolution Policy", summary: "How disputes between customers, professionals and employers are submitted and reviewed." },
  "acceptable-use": { title: "Acceptable Use Policy", summary: "Prohibited conduct, listing restrictions and marketplace safety requirements." },
};

export function generateStaticParams() {
  return Object.keys(policies).map((page) => ({ page }));
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params;
  const policy = policies[page];
  if (!policy) return {};
  return { title: policy.title, description: policy.summary, alternates: { canonical: `/legal/${page}` } };
}

export default async function LegalPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const policy = policies[page];
  if (!policy) notFound();
  return (
    <main className="mx-auto min-h-[65vh] max-w-3xl px-5 py-12">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--primary)]">AllJobMitra policies</p>
      <h1 className="mt-2 text-4xl font-black text-[var(--dark-navy)]">{policy.title}</h1>
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{policy.summary}</p>
      <article className="mt-8 rounded-2xl border border-[var(--lavender)] bg-white p-6 text-sm leading-7">
        <p>This policy must be finalized by AllJobMitra legal counsel for the jurisdictions in which the platform operates. The operational platform records and administrator workflows described elsewhere in this application do not constitute legal or regulatory verification.</p>
      </article>
    </main>
  );
}
