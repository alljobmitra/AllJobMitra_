import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function RecruiterDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (
    !session.user.roles.includes("RECRUITER") &&
    !session.user.roles.includes("EMPLOYER") &&
    !session.user.roles.includes("ADMIN") &&
    !session.user.roles.includes("SUPER_ADMIN")
  )
    redirect("/account/roles");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-10 lg:px-8">
      <p className="text-xs font-black text-[var(--primary)]">RECRUITMENT WORKSPACE</p>
      <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Recruiter dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Assigned jobs", href: "/recruiter/jobs" },
          { title: "Candidates", href: "/recruiter/candidates" },
          { title: "Interviews", href: "/recruiter/interviews" },
          { title: "Employer analytics", href: "/employer/analytics" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-2xl border border-[var(--lavender)] bg-white p-5 font-black text-[var(--dark-navy)]"
          >
            {item.title}
          </Link>
        ))}
      </div>
    </main>
  );
}
