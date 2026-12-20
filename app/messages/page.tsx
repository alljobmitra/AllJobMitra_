import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function MessagesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1100px] px-5 py-8 lg:px-8">
      <div className="grid min-h-[620px] overflow-hidden rounded-[24px] border border-[var(--lavender)] bg-white lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-[var(--border)] p-4 lg:border-r lg:border-b-0">
          <h1 className="text-xl font-black text-[var(--dark-navy)]">Messages</h1>
          <div className="mt-4 rounded-2xl border border-dashed border-[var(--border)] p-5 text-center text-sm text-[var(--muted)]">
            Conversations appear only after a booking or application authorizes participants.
          </div>
        </aside>
        <section className="grid place-items-center p-6 text-center">
          <div>
            <p className="font-black text-[var(--dark-navy)]">Select a conversation</p>
            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              Message history is loaded from PostgreSQL and delivered through the realtime provider when configured.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
