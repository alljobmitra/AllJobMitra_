import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function CustomerAddressesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Saved addresses</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Address records are stored and managed through the customer address APIs.
      </p>
    </main>
  );
}
