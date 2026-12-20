import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-10 lg:px-8">
      <div className="rounded-[24px] border border-[var(--lavender)] bg-white p-6 shadow-[0_12px_36px_rgba(48,36,169,.06)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black text-[var(--primary)]">MY PROFILE</p>
            <h1 className="mt-1 text-3xl font-black text-[var(--dark-navy)]">
              {session.user.name || "AllJobMitra member"}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">{session.user.email}</p>
          </div>
          <Link
            href="/profile/edit"
            className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-black text-[var(--primary)]"
          >
            Edit profile
          </Link>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/profile/resume"
            className="rounded-2xl border border-[var(--border)] p-5 text-sm font-black text-[var(--dark-navy)]"
          >
            Resumes
          </Link>
          <Link
            href="/profile/education"
            className="rounded-2xl border border-[var(--border)] p-5 text-sm font-black text-[var(--dark-navy)]"
          >
            Education
          </Link>
          <Link
            href="/profile/experience"
            className="rounded-2xl border border-[var(--border)] p-5 text-sm font-black text-[var(--dark-navy)]"
          >
            Experience
          </Link>
          <Link
            href="/profile/skills"
            className="rounded-2xl border border-[var(--border)] p-5 text-sm font-black text-[var(--dark-navy)]"
          >
            Skills
          </Link>
        </div>
      </div>
    </main>
  );
}
