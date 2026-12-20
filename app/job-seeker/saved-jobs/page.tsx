import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function SavedJobsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Saved jobs</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">Saved vacancies are loaded from PostgreSQL for this account.</p>
    </main>
  );
}
