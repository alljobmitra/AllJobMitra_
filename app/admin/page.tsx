"use client";

import { useEffect, useState } from "react";

export default function AdminDashboardPage() {
  const [data, setData] = useState<{ users: { total: number; active: number }; services: { pendingVerification: number; totalBookings: number }; employment: { activeVacancies: number }; operations: { openDisputes: number; pendingSupportTickets: number; fraudAlerts: number } } | null>(null);
  useEffect(() => { fetch("/api/admin/overview").then((r) => r.json()).then((r) => setData(r.data)).catch(() => setData(null)); }, []);
  const kpis = data ? [
    ["Total users", data.users.total], ["Active users", data.users.active], ["Pending verifications", data.services.pendingVerification], ["Total bookings", data.services.totalBookings],
    ["Active vacancies", data.employment.activeVacancies], ["Open disputes", data.operations.openDisputes], ["Support tickets", data.operations.pendingSupportTickets], ["Fraud alerts", data.operations.fraudAlerts],
  ] : [];
  return (
    <div>
      <div className="mb-6"><p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--primary)]">Super administrator</p><h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">Platform overview</h1></div>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(kpis.length ? kpis : [["Loading platform metrics", "—"]]).map(([label, value]) => <div key={String(label)} className="rounded-2xl border border-[var(--lavender)] bg-white p-5"><p className="text-xs font-bold text-[var(--muted)]">{label}</p><p className="mt-2 text-3xl font-black text-[var(--dark-navy)]">{String(value)}</p></div>)}
      </section>
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--lavender)] bg-white p-5"><h2 className="font-black text-[var(--dark-navy)]">Operational status</h2><p className="mt-4 text-sm text-[var(--muted)]">Metrics are sourced from persisted records. Integration health is available in System Health.</p></div>
        <div className="rounded-2xl border border-[var(--lavender)] bg-white p-5"><h2 className="font-black text-[var(--dark-navy)]">Revenue and reports</h2><p className="mt-4 text-sm text-[var(--muted)]">Use Finance and Reports for authorized financial operations. Revenue figures are sourced from persisted payments and ledger entries.</p></div>
      </section>
    </div>
  );
}
