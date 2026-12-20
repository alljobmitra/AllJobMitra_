import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function AccountProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[800px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Profile</h1>
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-6">
        <p className="text-sm text-[var(--muted)]">Name</p>
        <p className="mt-1 font-bold text-[var(--dark-navy)]">{session.user.name || "Not provided"}</p>
        <p className="mt-5 text-sm text-[var(--muted)]">Email</p>
        <p className="mt-1 font-bold text-[var(--dark-navy)]">{session.user.email}</p>
      </div>
    </main>
  );
}
