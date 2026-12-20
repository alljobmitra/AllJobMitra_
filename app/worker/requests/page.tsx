import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import Link from "next/link";

export default async function WorkerRequestsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  let requests: Array<{
    id: string;
    bookingReference: string;
    status: string;
    scheduledAt: Date;
    service: { name: string };
  }> = [];
  if (process.env.DATABASE_URL) {
    try {
      const profile = await prisma.workerProfile.findUnique({ where: { userId: session.user.id } });
      if (profile)
        requests = await prisma.booking.findMany({
          where: { workerProfileId: profile.id, status: { in: ["REQUESTED", "ACCEPTED", "CONFIRMED"] } },
          include: { service: { select: { name: true } } },
          orderBy: { scheduledAt: "asc" },
          take: 50,
        });
    } catch {}
  }
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <div>
        <p className="text-xs font-black text-[var(--primary)]">PROFESSIONAL WORK</p>
        <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Service requests</h1>
      </div>
      {requests.length ? (
        <div className="mt-6 grid gap-3">
          {requests.map((booking) => (
            <article key={booking.id} className="rounded-2xl border border-[var(--border)] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-black text-[var(--primary)]">{booking.bookingReference}</p>
                  <h2 className="mt-1 font-black text-[var(--dark-navy)]">{booking.service.name}</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">{booking.scheduledAt.toLocaleString("en-IN")}</p>
                </div>
                <span className="rounded-full bg-[var(--lavender)] px-3 py-1 text-xs font-black text-[var(--primary)]">
                  {booking.status}
                </span>
              </div>
              <Link
                href={`/worker/bookings/${booking.id}`}
                className="mt-4 inline-block text-sm font-black text-[var(--primary)]"
              >
                Open request
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
          <p className="font-black text-[var(--dark-navy)]">No active service requests</p>
          <p className="mt-2 text-sm text-[var(--muted)]">New eligible requests will appear here.</p>
        </div>
      )}
    </main>
  );
}
