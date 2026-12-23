import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { BrandLogo } from "@/components/layout/BrandLogo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const sections = [
 ["Overview", "/admin"], ["Users", "/admin/users"], ["Roles", "/admin/roles"], ["Workers", "/admin/users?role=WORKER"], ["Employers", "/admin/users?role=EMPLOYER"],
 ["Businesses", "/admin/users?role=BUSINESS"], ["Jobs", "/admin/jobs"], ["Services", "/admin/services"], ["Bookings", "/admin/bookings"],
 ["Verification", "/admin/verification"], ["Disputes", "/admin/disputes"], ["Support", "/admin/support"], ["Moderation", "/admin/moderation"],
 ["Fraud Alerts", "/admin/fraud"], ["Finance", "/admin/finance"], ["Subscriptions", "/admin/subscriptions"], ["Analytics", "/admin/analytics"],
 ["Categories", "/admin/categories"], ["Geographic Configuration", "/admin/locations"], ["Reports", "/admin/reports"], ["Audit Logs", "/admin/audit-logs"], ["System Health", "/admin/system-health"], ["Settings", "/admin/settings"],
];

function AdminSectionLinks() {
  return (
    <nav aria-label="Administration sections" className="space-y-0.5">
      {sections.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          className="block break-words rounded-lg px-3 py-2 text-sm font-semibold text-[var(--dark-navy)] transition hover:bg-[var(--lavender)] hover:text-[var(--primary)]"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const roles = session?.user?.roles ?? [];
  const allowed = ["SUPER_ADMIN","ADMIN","OPERATIONS_MANAGER","VERIFICATION_OFFICER","SUPPORT_AGENT","FINANCE_MANAGER","CONTENT_MODERATOR","BUSINESS_MANAGER"];
  if (!session?.user) redirect("/login");
  if (!roles.some((role) => allowed.includes(role))) redirect("/dashboard");
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-[1440px] flex-col gap-4 px-3 py-6 lg:flex-row lg:gap-0 lg:px-6">
      <details className="w-full rounded-2xl border border-[var(--lavender)] bg-white p-3 lg:hidden">
        <summary className="cursor-pointer rounded-lg px-3 py-2 text-sm font-bold text-[var(--dark-navy)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
          Administration sections
        </summary>
        <div className="mt-2 max-h-[50svh] overflow-y-auto">
          <AdminSectionLinks />
        </div>
      </details>
      <aside className="sticky top-20 hidden h-fit max-h-[calc(100vh-6rem)] w-56 shrink-0 overflow-y-auto rounded-2xl border border-[var(--lavender)] bg-white p-3 lg:block">
        <div className="px-3 py-2">
          <BrandLogo size="compact" />
          <p className="mt-2 text-xs font-black uppercase tracking-[0.16em] text-[var(--muted)]">Administration</p>
        </div>
        <AdminSectionLinks />
      </aside>
      <div className="min-w-0 flex-1 lg:pl-6">{children}</div>
    </main>
  );
}
