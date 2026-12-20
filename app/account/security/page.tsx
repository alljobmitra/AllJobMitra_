import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function AccountSecurityPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[800px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Security</h1>
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-6">
        <p className="font-bold text-[var(--dark-navy)]">Signed-in account</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Password changes and session invalidation are available through the protected account API.
        </p>
      </div>
    </main>
  );
}
