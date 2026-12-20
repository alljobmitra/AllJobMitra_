import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[800px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Notifications</h1>
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-6">
        <p className="text-sm text-[var(--muted)]">
          Persisted booking notifications will appear here through the notifications API.
        </p>
      </div>
    </main>
  );
}
