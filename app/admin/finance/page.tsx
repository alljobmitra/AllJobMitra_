import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function AdminFinancePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.roles.includes("ADMIN") && !session.user.roles.includes("SUPER_ADMIN")) redirect("/dashboard");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-10 lg:px-8">
      <p className="text-xs font-black text-[var(--primary)]">AUTHORIZED FINANCIAL OPERATIONS</p>
      <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Financial administration</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["Gross volume", "Platform revenue", "Pending withdrawals", "Refund volume"].map((label) => (
          <div key={label} className="rounded-2xl border border-[var(--lavender)] bg-white p-5">
            <p className="text-xs font-black text-[var(--muted)]">{label}</p>
            <p className="mt-2 text-2xl font-black text-[var(--dark-navy)]">—</p>
          </div>
        ))}
      </div>
    </main>
  );
}
