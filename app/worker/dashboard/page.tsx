import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";

export default async function WorkerDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.roles?.includes("WORKER") && !session.user.roles?.includes("ADMIN") && !session.user.roles?.includes("SUPER_ADMIN")) redirect("/account/roles");

  const profile = process.env.DATABASE_URL
    ? await prisma.workerProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true, profession: true, availabilityStatus: true, verificationStatus: true, serviceProfiles: { where: { isActive: true }, select: { id: true } } },
      })
    : null;
  const [requests, earnings] = profile && process.env.DATABASE_URL
    ? await Promise.all([
        prisma.booking.count({ where: { workerProfileId: profile.id, status: "REQUESTED" } }),
        prisma.workerEarning.aggregate({ where: { workerProfileId: profile.id }, _sum: { netAmount: true } }),
      ])
    : [null, null];
  const cards = [
    { title: "Service requests", description: "Review customer requests and respond to work that fits.", href: "/worker/requests", value: requests },
    { title: "Professional profile", description: "Maintain the skills and service details customers see.", href: "/worker/profile", value: profile ? `${profile.serviceProfiles.length} active services` : null },
    { title: "Availability and area", description: "Update whether and where you are currently accepting work.", href: "/worker/availability", value: profile?.availabilityStatus.replaceAll("_", " ") ?? null },
    { title: "Earnings history", description: "Review recorded earnings and payment activity.", href: "/worker/earnings", value: earnings?._sum.netAmount ? `₹${earnings._sum.netAmount.toString()}` : "—" },
  ];

  return (
    <main className="min-h-[70vh] bg-[var(--background)]">
      <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Professional workspace</p>
        <h1 className="mt-2 text-3xl font-black text-[var(--dark-navy)]">Worker dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Manage your service profile, decide when you are available, and review requests and recorded earnings.</p>
        {profile ? (
          <div className="mt-5 flex flex-wrap gap-3">
            <span className="rounded-full bg-[var(--lavender)] px-3 py-1.5 text-xs font-bold text-[var(--primary)]">{profile.profession || "Professional profile"}</span>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[var(--muted)]">Verification: {profile.verificationStatus.replaceAll("_", " ").toLowerCase()}</span>
          </div>
        ) : null}
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Link key={card.href} href={card.href} className="rounded-2xl border border-[var(--border)] bg-white p-5 transition hover:border-[#c5c1f6] hover:shadow-[0_8px_24px_rgba(39,34,104,.06)]">
              <h2 className="font-black text-[var(--dark-navy)]">{card.title}</h2>
              <p className="mt-2 min-h-[48px] text-sm leading-6 text-[var(--muted)]">{card.description}</p>
              <p className="mt-4 text-lg font-black capitalize text-[var(--primary)]">{card.value ?? "—"}</p>
            </Link>
          ))}
        </div>
        {!profile ? (
          <section className="mt-7 rounded-2xl border border-dashed border-[var(--border)] bg-white p-6">
            <h2 className="font-black text-[var(--dark-navy)]">Complete professional onboarding</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Set up your professional profile, choose service categories, and add your service area before expecting customer requests.</p>
            <Link href="/worker/onboarding" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white">Continue onboarding</Link>
          </section>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/jobs" className="inline-flex min-h-10 items-center rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-bold text-[var(--dark-navy)]">Explore jobs</Link>
          <Link href="/messages" className="inline-flex min-h-10 items-center rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-bold text-[var(--dark-navy)]">Messages</Link>
          <Link href="/notifications" className="inline-flex min-h-10 items-center rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-bold text-[var(--dark-navy)]">Notifications</Link>
        </div>
      </div>
    </main>
  );
}
