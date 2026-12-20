import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";

export default async function CustomerRequirementsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  let requirements: Array<{ id: string; title: string; description: string; location: string; status: string }> = [];
  if (process.env.DATABASE_URL) {
    try {
      requirements = await prisma.serviceRequirement.findMany({
        where: { ownerId: session.user.id },
        orderBy: { createdAt: "desc" },
      });
    } catch {}
  }
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-black text-[var(--dark-navy)]">Service requirements</h1>
      {requirements.length ? (
        <div className="mt-6 grid gap-3">
          {requirements.map((item) => (
            <article key={item.id} className="rounded-2xl border border-[var(--border)] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-black text-[var(--dark-navy)]">{item.title}</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">{item.location}</p>
                </div>
                <span className="rounded-full bg-[var(--lavender)] px-3 py-1 text-xs font-black text-[var(--primary)]">
                  {item.status}
                </span>
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">{item.description}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
          <p className="font-black text-[var(--dark-navy)]">No service requirements yet</p>
          <p className="mt-2 text-sm text-[var(--muted)]">Create one through the customer requirement API.</p>
        </div>
      )}
    </main>
  );
}
