"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { FormField, TextInput } from "@/components/ui/FormControls";
import { PasswordInput } from "@/components/ui/PasswordInput";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const googleAvailable = Boolean(process.env.NEXT_PUBLIC_AUTH_GOOGLE_AVAILABLE);
  const [error, setError] = useState("");

  function getReturnTo() {
    const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    return callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/account";
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const returnTo = getReturnTo();
      const result = await signIn("credentials", {
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        remember: form.get("remember") === "on",
        redirect: false,
        callbackUrl: returnTo,
      });
      if (result?.error) {
        setError(
          result.error === "EMAIL_NOT_VERIFIED"
            ? "Verify your email before signing in."
            : result.error === "ACCOUNT_INACTIVE"
              ? "This account is suspended or blocked."
              : "Email or password is incorrect.",
        );
      } else if (result?.ok) {
        router.push(returnTo);
      }
    } catch {
      setError("Unable to sign in right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[460px] rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[0_18px_50px_rgba(48,36,169,.08)] sm:p-9">
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Welcome back</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Sign in to AllJobMitra</p>
      </div>
      <form onSubmit={(event) => void submit(event)} className="space-y-4">
        <FormField id="login-email" label="Email address" required>
          {(fieldProps) => (
            <span className="field-control-shell flex h-12 items-center gap-2 rounded-xl border border-[var(--border)] px-3 focus-within:border-[var(--primary)]">
            <Mail className="h-4 w-4 text-[var(--muted)]" />
            <TextInput
              {...fieldProps}
              name="email"
              type="email"
              autoComplete="email"
              className="!w-auto min-w-0 flex-1 text-sm outline-none"
              placeholder="you@example.com"
            />
            </span>
          )}
        </FormField>
        <FormField id="login-password" label="Password" required>
          {(fieldProps) => (
            <span className="flex min-w-0 items-center gap-2">
              <LockKeyhole className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
              <PasswordInput
                {...fieldProps}
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
              />
            </span>
          )}
        </FormField>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-[var(--muted)]">
            <input name="remember" type="checkbox" />
            Remember me
          </label>
          <Link href="/forgot-password" className="font-bold text-[var(--primary)]">
            Forgot password?
          </Link>
        </div>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-bold text-white transition hover:bg-[var(--primary-dark)] disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      {googleAvailable && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-[var(--muted)]">
            <span className="h-px flex-1 bg-[var(--border)]" />
            or
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: getReturnTo() })}
            className="h-12 w-full rounded-xl border border-[var(--border)] text-sm font-bold text-[var(--dark-navy)]"
          >
            Continue with Google
          </button>
        </>
      )}
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        New to AllJobMitra?{" "}
        <Link href="/register" className="font-bold text-[var(--primary)]">
          Create an account
        </Link>
      </p>
    </div>
  );
}
