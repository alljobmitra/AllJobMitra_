"use client";

import { useCallback, useEffect, useState } from "react";

export default function AdminUsersPage() {
  type AdminUserRow = { id: string; name: string | null; email: string | null; accountStatus: string; createdAt: string; roles: Array<{ role: { name: string } }> };
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [q, setQ] = useState("");
  const load = useCallback(() => fetch(`/api/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`).then((r) => r.json()).then((r) => setUsers(r.data ?? [])), [q]);
  useEffect(() => { void load(); }, [load]);
  return (
    <div>
      <h1 className="text-3xl font-black text-[var(--dark-navy)]">User governance</h1>
      <div className="mt-5 flex gap-2"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone" className="w-full max-w-md rounded-xl border border-[var(--lavender)] px-4 py-2"/><button onClick={load} className="rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-black text-white">Search</button></div>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--lavender)] bg-white">
        <table className="w-full text-left text-sm"><thead className="border-b border-[var(--lavender)] text-xs uppercase text-[var(--muted)]"><tr><th className="p-4">User</th><th>Roles</th><th>Status</th><th>Registered</th></tr></thead><tbody>
          {users.map((u) => <tr key={u.id} className="border-b border-[var(--lavender)] last:border-0"><td className="p-4"><p className="font-bold">{u.name || "Unnamed user"}</p><p className="text-xs text-[var(--muted)]">{u.email || "No email"}</p></td><td>{u.roles?.map((r) => r.role.name).join(", ")}</td><td><span className="rounded-full bg-[var(--lavender)] px-2 py-1 text-xs font-bold">{u.accountStatus}</span></td><td>{new Date(u.createdAt).toISOString().slice(0, 10)}</td></tr>)}
        </tbody></table>
      </div>
    </div>
  );
}
