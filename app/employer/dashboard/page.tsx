import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";

export default async function EmployerDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.roles?.includes("EMPLOYER") && !session.user.roles?.includes("ADMIN") && !session.user.roles?.includes("SUPER_ADMIN")) redirect("/account/roles");

  const membership = process.env.DATABASE_URL
    ? await prisma.companyMember.findFirst({ where: { userId: session.user.id }, select: { companyId: true, company: { select: { name: true, verificationStatus: true } } } })
    : null;
  const metrics = membership && process.env.DATABASE_URL
    ? await Promise.all([
        prisma.job.count({ where: { companyId: membership.companyId } }),
        prisma.jobApplication.count({ where: { job: { companyId: membership.companyId } } }),
        prisma.jobApplication.count({ where: { job: { companyId: membership.companyId }, status: "SHORTLISTED" } }),
      ])
    : null;
  const cards = [
    { title: "Company profile", description: "Keep your organization information and verification details current.", href: "/employer/company", value: membership?.company.name ?? "Set up a company" },
    { title: "Manage jobs", description: "Create drafts, publish vacancies, and update role information.", href: "/employer/jobs", value: metrics?.[0] ?? "—" },
    { title: "Applicants", description: "Review candidate applications and update recruitment stages.", href: "/employer/applicants", value: metrics?.[1] ?? "—" },
    { title: "Shortlisted", description: "Continue the review of candidates marked for next steps.", href: "/employer/applicants", value: metrics?.[2] ?? "—" },
  ];

  return (
    <main className="min-h-[70vh] bg-[var(--background)]">
      <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Hiring workspace</p>
        <h1 className="mt-2 text-3xl font-black text-[var(--dark-navy)]">Employer dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Publish clear vacancies, review candidate applications, and keep recruitment activity organized through your company workspace.</p>
        {membership ? <p className="mt-4 text-sm font-bold text-[var(--dark-navy)]">{membership.company.name} · Verification: {membership.company.verificationStatus.toLowerCase()}</p> : null}
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Link key={card.href} href={card.href} className="rounded-2xl border border-[var(--border)] bg-white p-5 transition hover:border-[#c5c1f6] hover:shadow-[0_8px_24px_rgba(39,34,104,.06)]">
              <h2 className="font-black text-[var(--dark-navy)]">{card.title}</h2>
              <p className="mt-2 min-h-[48px] text-sm leading-6 text-[var(--muted)]">{card.description}</p>
              <p className="mt-4 text-lg font-black text-[var(--primary)]">{card.value}</p>
            </Link>
          ))}
        </div>
        <section className="mt-7 rounded-2xl border border-[var(--lavender)] bg-white p-6">
          <h2 className="text-lg font-black text-[var(--dark-navy)]">Move hiring forward</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">Specify role expectations, experience, location, and work type in each vacancy. Review applications against job-related criteria and update status as decisions are made.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/employer/jobs/create" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white">Post a vacancy</Link>
            <Link href="/employer/interviews" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-bold text-[var(--dark-navy)]">Manage interviews</Link>
            <Link href="/employer/analytics" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-bold text-[var(--dark-navy)]">Recruitment analytics</Link>
            <Link href="/messages" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-bold text-[var(--dark-navy)]">Messages</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
