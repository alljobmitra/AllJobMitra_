import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { CompanyProfileForm } from "@/components/employer/CompanyProfileForm";
export default async function EmployerCompanyPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Company profile</h1>
      <CompanyProfileForm />
    </main>
  );
}
