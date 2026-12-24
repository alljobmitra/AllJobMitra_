import { auth } from "@/lib/auth/auth";
import { GoogleAccountLink } from "@/components/auth/GoogleAccountLink";
import { isGoogleAuthConfigured } from "@/lib/auth/providers";
import { prisma } from "@/lib/db/prisma";
import { redirect } from "next/navigation";

export default async function AccountSecurityPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const googleAccount = process.env.DATABASE_URL
    ? await prisma.account.findFirst({
        where: { userId: session.user.id, provider: "google" },
        select: { id: true },
      })
    : null;
  return (
    <main className="mx-auto min-h-[70vh] max-w-[800px] px-5 py-10 lg:px-8">
      <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Security</h1>
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-6">
        <p className="font-bold text-[var(--dark-navy)]">Signed-in account</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Password changes and session invalidation are available through the protected account API.
        </p>
        <div className="mt-6 border-t border-[var(--border)] pt-5">
          <h2 className="font-bold text-[var(--dark-navy)]">Connected sign-in methods</h2>
          <GoogleAccountLink available={isGoogleAuthConfigured()} linked={Boolean(googleAccount)} />
        </div>
      </div>
    </main>
  );
}
