import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export default async function AccountRolesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[800px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Roles</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {session.user.roles?.map((role) => (
          <span
            key={role}
            className="rounded-full bg-[var(--lavender)] px-4 py-2 text-sm font-bold text-[var(--primary)]"
          >
            {role}
          </span>
        ))}
      </div>
      <p className="mt-6 max-w-xl text-sm leading-6 text-[var(--muted)]">
        Additional roles can be activated through the role API without creating another account.
      </p>
    </main>
  );
}
