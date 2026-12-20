import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function JobSeekerProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Professional profile</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Update profile data through the authorized job-seeker profile API.
      </p>
    </main>
  );
}
