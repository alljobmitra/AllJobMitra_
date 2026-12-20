import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
export default async function EmployerApplicantsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1100px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Applicant pipeline</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Applicant data is visible only for the authorized company and its vacancies.
      </p>
    </main>
  );
}
