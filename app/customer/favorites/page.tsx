import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";

export default async function CustomerFavoritesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  let favorites: Array<{ id: string; workerProfile: { profession: string | null; user: { name: string | null } } }> =
    [];
  if (process.env.DATABASE_URL) {
    try {
      favorites = await prisma.favoriteProfessional.findMany({
        where: { userId: session.user.id },
        include: { workerProfile: { include: { user: { select: { name: true } } } } },
      });
    } catch {}
  }
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-black text-[var(--dark-navy)]">Saved professionals</h1>
      {favorites.length ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {favorites.map((item) => (
            <article key={item.id} className="rounded-2xl border border-[var(--border)] bg-white p-5">
              <p className="text-xs font-black text-[var(--primary)]">
                {item.workerProfile.profession || "Professional"}
              </p>
              <h2 className="mt-1 font-black text-[var(--dark-navy)]">
                {item.workerProfile.user.name || "Professional"}
              </h2>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
          <p className="font-black text-[var(--dark-navy)]">No saved professionals</p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Favorite professionals will appear here after you save them.
          </p>
        </div>
      )}
    </main>
  );
}
