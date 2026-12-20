import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";

export default async function CustomerDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.roles.some((role) => ["CUSTOMER", "ADMIN", "SUPER_ADMIN"].includes(role))) redirect("/account/roles");

  const metrics = process.env.DATABASE_URL
    ? await Promise.all([
        prisma.booking.count({ where: { customerId: session.user.id } }),
        prisma.favoriteProfessional.count({ where: { userId: session.user.id } }),
        prisma.customerAddress.count({ where: { userId: session.user.id } }),
        prisma.supportTicket.count({ where: { requesterId: session.user.id, status: "OPEN" } }),
      ])
    : null;
  const cards = [
    { title: "My bookings", description: "Review requests and follow service progress.", href: "/customer/bookings", count: metrics?.[0] },
    { title: "Saved professionals", description: "Return to profiles you have saved.", href: "/customer/favorites", count: metrics?.[1] },
    { title: "Saved addresses", description: "Manage the addresses used for service requests.", href: "/customer/addresses", count: metrics?.[2] },
    { title: "Open support tickets", description: "Continue a conversation with platform support.", href: "/contact", count: metrics?.[3] },
  ];

  return (
    <main className="min-h-[70vh] bg-[var(--background)]">
      <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Customer workspace</p>
        <h1 className="mt-2 text-3xl font-black text-[var(--dark-navy)]">Your service dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Find local help, manage saved places, and keep service requests and support activity together.</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Link key={card.href} href={card.href} className="rounded-2xl border border-[var(--border)] bg-white p-5 transition hover:border-[#c5c1f6] hover:shadow-[0_8px_24px_rgba(39,34,104,.06)]">
              <p className="text-sm font-black text-[var(--dark-navy)]">{card.title}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{card.description}</p>
              <p className="mt-4 text-2xl font-black text-[var(--primary)]">{card.count ?? "—"}</p>
              <span className="text-xs text-[var(--muted)]">{card.count === undefined ? "Account records" : "Recorded in your account"}</span>
            </Link>
          ))}
        </div>
        <section className="mt-7 rounded-2xl border border-[var(--lavender)] bg-white p-6">
          <h2 className="text-lg font-black text-[var(--dark-navy)]">Start with a service requirement</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">Browse service categories and professional profiles before sending a request. Review the profile details and confirm timing and scope with the professional.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/services" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white">Find services</Link>
            <Link href="/customer/requirements" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-bold text-[var(--dark-navy)]">Manage requirements</Link>
            <Link href="/messages" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] px-4 text-sm font-bold text-[var(--dark-navy)]">Messages</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
