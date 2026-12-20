import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function WalletPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <p className="text-xs font-black text-[var(--primary)]">DIGITAL WALLET</p>
      <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Wallet</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--lavender)] bg-white p-5">
          <p className="text-xs font-black text-[var(--muted)]">Available</p>
          <p className="mt-2 text-3xl font-black text-[var(--dark-navy)]">₹0.00</p>
        </div>
        <div className="rounded-2xl border border-[var(--lavender)] bg-white p-5">
          <p className="text-xs font-black text-[var(--muted)]">Pending</p>
          <p className="mt-2 text-3xl font-black text-[var(--dark-navy)]">₹0.00</p>
        </div>
        <div className="rounded-2xl border border-[var(--lavender)] bg-white p-5">
          <p className="text-xs font-black text-[var(--muted)]">Held</p>
          <p className="mt-2 text-3xl font-black text-[var(--dark-navy)]">₹0.00</p>
        </div>
      </div>
      <div className="mt-5 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
        <p className="font-black text-[var(--dark-navy)]">No wallet ledger entries yet</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Balances will be derived only from verified ledger transactions.
        </p>
      </div>
    </main>
  );
}
