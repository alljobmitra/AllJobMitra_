import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
export default async function EmployerJobsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1100px] px-5 py-10 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Company jobs</h1>
        <Link
          href="/employer/jobs/create"
          className="rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white"
        >
          Create job
        </Link>
      </div>
      <p className="mt-5 text-sm text-[var(--muted)]">
        Job records are loaded from PostgreSQL and remain separate from public service listings.
      </p>
    </main>
  );
}
