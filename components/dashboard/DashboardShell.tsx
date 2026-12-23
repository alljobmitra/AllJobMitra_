"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import type { RoleName } from "@prisma/client";
import { useState } from "react";
import { LayoutDashboard, Bell, BriefcaseBusiness, UserRound, Settings, LogOut, Building2 } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

const roleLinks: Record<RoleName, Array<{ label: string; href: string }>> = {
  CUSTOMER: [
    { label: "Overview", href: "/customer/dashboard" },
    { label: "Find services", href: "/services" },
    { label: "Bookings", href: "/customer/bookings" },
    { label: "Requirements", href: "/customer/requirements" },
    { label: "Saved professionals", href: "/customer/favorites" },
    { label: "Addresses", href: "/customer/addresses" },
    { label: "Messages", href: "/messages" },
    { label: "Payments", href: "/payments" },
    { label: "Invoices", href: "/invoices" },
  ],
  WORKER: [
    { label: "Overview", href: "/worker/dashboard" },
    { label: "Professional profile", href: "/worker/profile" },
    { label: "Service area", href: "/worker/service-area" },
    { label: "Requests", href: "/worker/requests" },
    { label: "Availability", href: "/worker/availability" },
    { label: "Earnings", href: "/worker/earnings" },
    { label: "Explore jobs", href: "/jobs" },
    { label: "Messages", href: "/messages" },
  ],
  JOB_SEEKER: [
    { label: "Overview", href: "/job-seeker/dashboard" },
    { label: "Profile", href: "/job-seeker/profile" },
    { label: "Applications", href: "/job-seeker/applications" },
    { label: "Saved Jobs", href: "/job-seeker/saved-jobs" },
    { label: "Find jobs", href: "/jobs" },
    { label: "Interviews", href: "/interviews" },
    { label: "Messages", href: "/messages" },
  ],
  EMPLOYER: [
    { label: "Overview", href: "/employer/dashboard" },
    { label: "Company profile", href: "/employer/company" },
    { label: "Post a job", href: "/employer/jobs/create" },
    { label: "Jobs", href: "/employer/jobs" },
    { label: "Applicants", href: "/employer/applicants" },
    { label: "Interviews", href: "/employer/interviews" },
    { label: "Analytics", href: "/employer/analytics" },
    { label: "Billing", href: "/subscriptions" },
  ],
  RECRUITER: [
    { label: "Overview", href: "/recruiter/dashboard" },
    { label: "Jobs", href: "/recruiter/jobs" },
    { label: "Candidates", href: "/recruiter/candidates" },
    { label: "Interviews", href: "/recruiter/interviews" },
  ],
  BUSINESS: [
    { label: "Overview", href: "/business/dashboard" },
    { label: "Workers", href: "/business/workers" },
    { label: "Service requests", href: "/customer/requirements" },
    { label: "Messages", href: "/messages" },
  ],
  ADMIN: [
    { label: "Admin overview", href: "/admin" },
    { label: "Users", href: "/admin/users" },
    { label: "Verification", href: "/admin/verification" },
    { label: "Finance", href: "/admin/finance" },
  ],
  SUPER_ADMIN: [
    { label: "Enterprise admin", href: "/admin" },
    { label: "Users", href: "/admin/users" },
  ],
  OPERATIONS_MANAGER: [{ label: "Operations", href: "/admin" }],
  VERIFICATION_OFFICER: [{ label: "Verification queue", href: "/admin/verification" }],
  SUPPORT_AGENT: [{ label: "Support", href: "/admin/support" }],
  FINANCE_MANAGER: [{ label: "Finance", href: "/admin/finance" }],
  CONTENT_MODERATOR: [{ label: "Moderation", href: "/admin/moderation" }],
  BUSINESS_MANAGER: [{ label: "Businesses", href: "/admin/users?role=BUSINESS" }],
};

export function DashboardShell({
  roles,
  activeRole,
  name,
  children,
}: {
  roles: RoleName[];
  activeRole: RoleName;
  name?: string | null;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [switchError, setSwitchError] = useState("");

  async function switchRole(role: RoleName) {
    setSwitchError("");
    try {
      const response = await fetch("/api/account/active-role", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!response.ok) {
        setSwitchError("Your active workspace could not be changed. Please try again.");
        return;
      }
      const routes: Partial<Record<RoleName, string>> = {
        CUSTOMER: "/customer/dashboard",
        WORKER: "/worker/dashboard",
        JOB_SEEKER: "/job-seeker/dashboard",
        EMPLOYER: "/employer/dashboard",
        RECRUITER: "/recruiter/dashboard",
        BUSINESS: "/business/dashboard",
        ADMIN: "/dashboard",
        SUPER_ADMIN: "/dashboard",
      };
      router.push(routes[role] || "/dashboard");
      router.refresh();
    } catch {
      setSwitchError("Your active workspace could not be changed. Check your connection and try again.");
    }
  }

  const links = roleLinks[activeRole] || roleLinks.CUSTOMER;
  return (
    <main className="min-h-[calc(100vh-72px)] bg-[var(--background)]">
      <div className="mx-auto flex max-w-[1280px] gap-4 px-4 py-5 lg:px-6">
        <aside className="sticky top-20 hidden h-fit max-h-[calc(100vh-6rem)] w-[230px] shrink-0 overflow-y-auto rounded-[18px] border border-[var(--lavender)] bg-white p-3 lg:block">
          <div className="mb-3 px-3 py-2">
            <BrandLogo size="compact" />
            <p className="mt-1 text-sm font-black text-[var(--dark-navy)]">{name || "My workspace"}</p>
          </div>
          <nav className="space-y-1" aria-label="Dashboard navigation">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--dark-navy)] transition hover:bg-[var(--lavender)]"
            >
              <LayoutDashboard className="h-4 w-4 text-[var(--primary)]" />
              Dashboard
            </Link>
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--dark-navy)] transition hover:bg-[var(--lavender)]"
              >
                <BriefcaseBusiness className="h-4 w-4 text-[var(--muted)]" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <Link href="/notifications" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[var(--lavender)]">
              <Bell className="h-4 w-4 text-[var(--primary)]" />
              Notifications
            </Link>
            <Link href="/account" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[var(--lavender)]">
              <Settings className="h-4 w-4 text-[var(--muted)]" />
              Settings
            </Link>
            <button type="button" onClick={() => void signOut({ callbackUrl: "/" })} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50">
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </aside>
        <section className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--lavender)] bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[var(--primary)]" />
              <div>
                <p className="text-xs font-bold text-[var(--muted)]">Active role</p>
                <p className="text-sm font-black text-[var(--dark-navy)]">{activeRole.replaceAll("_", " ")}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-[var(--border)]" aria-label="Open notifications">
                <Bell className="h-4 w-4" />
              </Link>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--lavender)] text-sm font-black text-[var(--primary)]">
                <UserRound className="h-4 w-4" />
              </div>
            </div>
          </div>
          <nav aria-label="Workspace navigation" className="mb-4 flex gap-2 overflow-x-auto rounded-xl border border-[var(--lavender)] bg-white p-2 lg:hidden">
            {links.map((item) => (
              <Link key={item.href} href={item.href} className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold text-[var(--dark-navy)] hover:bg-[var(--lavender)]">
                {item.label}
              </Link>
            ))}
          </nav>
          {roles.length > 1 && (
            <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
              {roles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => void switchRole(role)}
                  data-role={role}
                  className={`h-9 shrink-0 rounded-full px-4 text-xs font-black ${role === activeRole ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] bg-white text-[var(--dark-navy)]"}`}
                >
                  {role.replaceAll("_", " ")}
                </button>
              ))}
            </div>
          )}
          {switchError ? <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{switchError}</p> : null}
          {children}
        </section>
      </div>
    </main>
  );
}
