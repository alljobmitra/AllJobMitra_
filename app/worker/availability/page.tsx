import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function WorkerAvailabilityPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.roles?.includes("WORKER")) redirect("/account/roles");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Availability</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">Configure working days and hours through the availability API.</p>
    </main>
  );
}
