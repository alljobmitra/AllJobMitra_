import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { isGoogleAuthConfigured } from "@/lib/auth/providers";

export const metadata: Metadata = { title: "Create Account", robots: { index: false, follow: false }, alternates: { canonical: "/register" } };

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[680px] rounded-[24px] border border-[var(--border)] bg-white p-9 text-center text-sm text-[var(--muted)]">
          Loading registration...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}

async function RegisterContent() {
  await connection();
  return <RegisterForm googleAvailable={isGoogleAuthConfigured()} />;
}
