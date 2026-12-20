import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";

export default async function JobSeekerDashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.roles?.includes("JOB_SEEKER")) redirect("/account/roles");

  const data = process.env.DATABASE_URL
    ? await Promise.all([
        prisma.jobSeekerProfile.findUnique({ where: { userId: session.user.id }, select: { headline: true, profileCompletion: true } }),
        prisma.jobApplication.count({ where: { applicantId: session.user.id } }),
        prisma.savedJob.count({ where: { userId: session.user.id } }),
        prisma.interview.count({ where: { application: { applicantId: session.user.id }, scheduledAt: { gte: new Date() } } }),
      ])
    : null;
  const [profile, applicationCount, savedCount, interviewCount] = data ?? [null, null, null, null];
  const cards = [
    { title: "My profile", description: "Add relevant skills and experience to help employers understand your background.", href: "/job-seeker/profile", value: profile ? `${profile.profileCompletion}% complete` : "Set up profile" },
    { title: "Applications", description: "Review submitted applications and any status updates.", href: "/job-seeker/applications", value: applicationCount ?? "—" },
    { title: "Saved jobs", description: "Return to vacancies you saved for another look.", href: "/job-seeker/saved-jobs", value: savedCount ?? "—" },
    { title: "Interviews", description: "Review scheduled interviews and organizer-provided instructions.", href: "/interviews", value: interviewCount ?? "—" },
  ];

  return (
    <main className="min-h-[70vh] bg-[var(--background)]">
      <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Career workspace</p>
        <h1 className="mt-2 text-3xl font-black text-[var(--dark-navy)]">Job seeker dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{profile?.headline || "Keep your career profile up to date, find relevant published vacancies, and follow your application progress."}</p>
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
          <h2 className="text-lg font-black text-[var(--dark-navy)]">Find your next opportunity</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">Review role requirements and employer details before applying. Keep your application history and interview dates in your account.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/jobs" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white">Browse published jobs</Link>
            <Link href="/messages" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-bold text-[var(--dark-navy)]">Messages</Link>
            <Link href="/notifications" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-bold text-[var(--dark-navy)]">Notifications</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
