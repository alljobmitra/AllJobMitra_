import { connection } from "next/server";
import { WorkerTrackingControls } from "@/components/tracking/WorkerTrackingControls";

export default async function WorkerTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;

  return (
    <main className="mx-auto min-h-[70vh] max-w-[700px] px-5 py-10 lg:px-8">
      <div className="rounded-[24px] border border-[var(--lavender)] bg-white p-6 shadow-[0_12px_36px_rgba(48,36,169,.06)]">
        <p className="text-xs font-black text-[var(--primary)]">LIVE BOOKING COORDINATION</p>
        <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Location sharing</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Tracking starts only after this booking is eligible and you explicitly choose to start it.
        </p>
        <WorkerTrackingControls bookingId={id} />
      </div>
    </main>
  );
}
