import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function BusinessDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (
    !session.user.roles.includes("BUSINESS") &&
    !session.user.roles.includes("EMPLOYER") &&
    !session.user.roles.includes("ADMIN") &&
    !session.user.roles.includes("SUPER_ADMIN")
  )
    redirect("/account/roles");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-10 lg:px-8">
      <p className="text-xs font-black text-[var(--primary)]">BUSINESS WORKSPACE</p>
      <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Business dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Workers", href: "/business/workers" },
          { title: "Assignments", href: "/business/workers" },
          { title: "Requirements", href: "/business/requirements" },
          { title: "Analytics", href: "/business/analytics" },
        ].map((item) => (
          <Link
            key={item.href + item.title}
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
