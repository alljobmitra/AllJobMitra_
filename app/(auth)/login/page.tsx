import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { isGoogleAuthConfigured } from "@/lib/auth/providers";

export const metadata: Metadata = { title: "Sign In", robots: { index: false, follow: false }, alternates: { canonical: "/login" } };

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[]; code?: string | string[]; verified?: string | string[] }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[460px] rounded-[24px] border border-[var(--border)] bg-white p-9 text-center text-sm text-[var(--muted)]">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const { error, code, verified } = await searchParams;
  return (
    <LoginForm
      googleAvailable={isGoogleAuthConfigured()}
      providerError={typeof error === "string" ? error : null}
      providerErrorCode={typeof code === "string" ? code : null}
      verified={verified === "1"}
    />
  );
}
