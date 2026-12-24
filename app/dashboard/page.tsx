import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { prisma } from "@/lib/db/prisma";
import type { RoleName } from "@prisma/client";
import Link from "next/link";
import { getDashboardPathForRoles } from "@/lib/auth/routes";

export default async function UnifiedDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const roles = session.user.roles;
  if (roles.length === 1) {
    const roleDashboard = getDashboardPathForRoles(roles);
    if (roleDashboard !== "/dashboard") redirect(roleDashboard);
  }
  let activeRole: RoleName = roles.includes("CUSTOMER") ? "CUSTOMER" : (roles[0] ?? "CUSTOMER");
  let recentActivity: Array<{ id: string; action: string; entityType: string; createdAt: Date }> = [];
  if (process.env.DATABASE_URL) {
    const preference = await prisma.dashboardPreference.findUnique({ where: { userId: session.user.id } });
    const persisted = preference?.activeRole;
    if (persisted && roles.includes(persisted)) activeRole = persisted;
  }

  let counts = { customerBookings: 0, applications: 0, savedJobs: 0, unreadNotifications: 0, workerRequests: 0 };
  if (process.env.DATABASE_URL) {
    const [customerBookings, applications, savedJobs, unreadNotifications, workerProfile, activity] = await Promise.all([
      prisma.booking.count({ where: { customerId: session.user.id } }),
      prisma.jobApplication.count({ where: { applicantId: session.user.id } }),
      prisma.savedJob.count({ where: { userId: session.user.id } }),
      prisma.notification.count({ where: { userId: session.user.id, isRead: false } }),
      prisma.workerProfile.findUnique({ where: { userId: session.user.id }, select: { id: true } }),
      prisma.activityLog.findMany({
        where: { actorId: session.user.id, visibility: "PRIVATE" },
        select: { id: true, action: true, entityType: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);
    const workerRequests = workerProfile
      ? await prisma.booking.count({ where: { workerProfileId: workerProfile.id } })
      : 0;
    counts = { customerBookings, applications, savedJobs, unreadNotifications, workerRequests };
    recentActivity = activity;
  }

  return (
    <DashboardShell roles={roles} activeRole={activeRole} name={session.user.name}>
      <div className="mb-4 rounded-[18px] border border-[var(--lavender)] bg-white p-5">
        <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--primary)]">Your AllJobMitra workspace</p>
        <h1 className="mt-1 text-2xl font-black text-[var(--dark-navy)]">Welcome{session.user.name ? `, ${session.user.name}` : ""}</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Choose an active role above to open its tools. Activity and counts below reflect records associated with your account.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Bookings", value: counts.customerBookings, href: "/customer/bookings" },
          { label: "Applications", value: counts.applications, href: "/job-seeker/applications" },
          { label: "Saved jobs", value: counts.savedJobs, href: "/job-seeker/saved-jobs" },
          { label: "Worker requests", value: counts.workerRequests, href: "/worker/requests" },
          { label: "Unread", value: counts.unreadNotifications, href: "/notifications" },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-[18px] border border-[var(--lavender)] bg-white p-5"
          >
            <p className="text-xs font-black text-[var(--muted)]">{item.label}</p>
            <p className="mt-2 text-3xl font-black text-[var(--dark-navy)]">{item.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-[18px] border border-[var(--lavender)] bg-white p-5">
          <h2 className="text-lg font-black text-[var(--dark-navy)]">Recent activity</h2>
          {recentActivity.length ? (
            <ol className="mt-4 space-y-3">
              {recentActivity.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0">
                  <div>
                    <p className="text-sm font-bold text-[var(--dark-navy)]">{item.action.replaceAll("_", " ").toLowerCase()}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{item.entityType.replaceAll("_", " ").toLowerCase()}</p>
                  </div>
                  <time className="shrink-0 text-xs text-[var(--muted)]" dateTime={item.createdAt.toISOString()}>{item.createdAt.toLocaleDateString("en-IN")}</time>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-4 rounded-xl bg-[var(--background)] p-4">
              <p className="text-sm font-bold text-[var(--dark-navy)]">No recent account activity</p>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">Your bookings, applications, and profile updates will appear here after you use those platform workflows.</p>
            </div>
          )}
        </section>
        <section className="rounded-[18px] border border-[var(--lavender)] bg-white p-5">
          <h2 className="text-lg font-black text-[var(--dark-navy)]">Quick actions</h2>
          <div className="mt-3 grid gap-2">
            <Link
              href="/services"
              className="rounded-xl bg-[var(--lavender)] px-4 py-3 text-sm font-black text-[var(--primary)]"
            >
              Find a professional
            </Link>
            <Link
              href="/jobs"
              className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-black text-[var(--dark-navy)]"
            >
              Browse jobs
            </Link>
            <Link
              href="/customer/requirements"
              className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-black text-[var(--dark-navy)]"
            >
              Post requirement
            </Link>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
