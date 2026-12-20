import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import Link from "next/link";

export default async function CustomerBookingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  let bookings: Array<{
    id: string;
    bookingReference: string;
    status: string;
    scheduledAt: Date;
    service: { name: string };
  }> = [];
  if (process.env.DATABASE_URL) {
    try {
      bookings = await prisma.booking.findMany({
        where: { customerId: session.user.id },
        include: { service: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 50,
      });
    } catch {}
  }
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-black text-[var(--primary)]">MY SERVICES</p>
          <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">My bookings</h1>
        </div>
        <Link href="/services" className="rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-black text-white">
          Find a professional
        </Link>
      </div>
      {bookings.length ? (
        <div className="mt-6 grid gap-3">
          {bookings.map((booking) => (
            <article key={booking.id} className="rounded-2xl border border-[var(--border)] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black text-[var(--primary)]">{booking.bookingReference}</p>
                  <h2 className="mt-1 font-black text-[var(--dark-navy)]">{booking.service.name}</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Scheduled {booking.scheduledAt.toLocaleString("en-IN")}
                  </p>
                </div>
                <span className="rounded-full bg-[var(--lavender)] px-3 py-1 text-xs font-black text-[var(--primary)]">
                  {booking.status}
                </span>
              </div>
              <Link
                href={`/customer/bookings/${booking.id}`}
                className="mt-4 inline-block text-sm font-black text-[var(--primary)]"
              >
                View details
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
          <p className="font-black text-[var(--dark-navy)]">No service bookings yet</p>
          <p className="mt-2 text-sm text-[var(--muted)]">Your real booking history will appear here.</p>
        </div>
      )}
    </main>
  );
}
