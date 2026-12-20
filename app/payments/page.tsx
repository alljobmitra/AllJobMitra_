import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function PaymentsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <p className="text-xs font-black text-[var(--primary)]">BILLING</p>
      <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Payments</h1>
      <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
        <p className="font-black text-[var(--dark-navy)]">No payment history available</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Payments appear only after a verified Razorpay transaction is recorded.
        </p>
      </div>
    </main>
  );
}
