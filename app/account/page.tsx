import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Account</h1>
      <p className="mt-2 text-[var(--muted)]">Manage your identity and marketplace roles.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Profile", href: "/account/profile", text: "Personal and location details" },
          { title: "Security", href: "/account/security", text: "Password and account security" },
          { title: "Roles", href: "/account/roles", text: "Active and available roles" },
          { title: "Dashboard", href: "/dashboard", text: "Open role-aware dashboard" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm"
          >
            <span className="font-bold text-[var(--dark-navy)]">{item.title}</span>
            <span className="mt-2 block text-sm text-[var(--muted)]">{item.text}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
