import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function RecruiterInterviewsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1100px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-black text-[var(--dark-navy)]">Recruitment interviews</h1>
      <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white p-10 text-center">
        <p className="font-black text-[var(--dark-navy)]">No interviews scheduled</p>
        <p className="mt-2 text-sm text-[var(--muted)]">Authorized interview records will appear here.</p>
      </div>
    </main>
  );
}
