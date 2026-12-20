import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { WorkerOnboardingForm } from "@/components/worker/WorkerOnboardingForm";

export default async function WorkerOnboardingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.roles?.includes("WORKER")) redirect("/account/roles");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Professional onboarding</h1>
      <WorkerOnboardingForm />
    </main>
  );
}
