"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { FormField, TextInput } from "@/components/ui/FormControls";
import { PasswordInput } from "@/components/ui/PasswordInput";

const providerErrorMessages: Record<string, string> = {
  AccessDenied: "Google sign-in was cancelled or denied.",
  Configuration: "Google sign-in is not configured correctly. Please contact support.",
  OAuthAccountNotLinked: "This email already has another sign-in method. Sign in with your password, then connect Google in Account > Security.",
  OAuthCallback: "Google could not complete sign-in. Please try again.",
  OAuthCallbackError: "Google could not complete sign-in. Please try again.",
  OAuthSignInError: "Google sign-in could not be started. Please try again.",
  OAuthSignin: "Google sign-in could not be started. Please try again.",
};

export function LoginForm({
  googleAvailable,
  providerError,
  providerErrorCode,
  verified = false,
}: {
  googleAvailable: boolean;
  providerError: string | null;
  providerErrorCode: string | null;
  verified?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [notice] = useState(verified ? "Email verified. Sign in to open your workspace." : "");
  const [error, setError] = useState(
    providerError === "CredentialsSignin"
      ? providerErrorCode === "email_not_verified"
        ? "Verify your email before signing in."
        : providerErrorCode === "account_inactive"
          ? "This account is suspended or blocked."
          : providerErrorCode === "rate_limited"
            ? "Too many sign-in attempts. Please wait and try again."
            : providerErrorCode === "database_unavailable"
              ? "We cannot reach the account service right now. Please try signing in again shortly."
            : "Email or password is incorrect."
      : providerError
        ? (providerErrorMessages[providerError] ?? "Sign-in failed. Please try again.")
        : "",
  );

  useEffect(() => {
    let savedEmail = "";
    try {
      savedEmail = sessionStorage.getItem("alljobmitra:login-email") ?? "";
    } catch {
      // The email field remains editable if browser storage is unavailable.
    }
    const timeout = window.setTimeout(() => setEmail(savedEmail), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  function getReturnTo() {
    const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    return callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/dashboard";
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const submittedEmail = String(form.get("email") ?? "");
      const returnTo = getReturnTo();
      const result = await signIn("credentials", {
        email: submittedEmail,
        password: String(form.get("password") ?? ""),
        remember: form.get("remember") === "on",
        redirect: false,
        callbackUrl: returnTo,
      });
      if (result?.error) {
        if (result.error === "CredentialsSignin" && result.code === "email_not_verified") {
          try {
            sessionStorage.setItem("alljobmitra:verification-email", submittedEmail);
          } catch {
            // The verification page still accepts a manually entered email.
          }
        }
        setError(
          result.error === "CredentialsSignin" && result.code === "email_not_verified"
            ? "Verify your email before signing in."
            : result.error === "CredentialsSignin" && result.code === "account_inactive"
              ? "This account is suspended or blocked."
              : result.error === "CredentialsSignin" && result.code === "rate_limited"
                ? "Too many sign-in attempts. Please wait and try again."
                : result.error === "CredentialsSignin" && result.code === "database_unavailable"
                  ? "We cannot reach the account service right now. Please try signing in again shortly."
                : "Email or password is incorrect.",
        );
      } else if (result?.ok) {
        try {
          sessionStorage.removeItem("alljobmitra:login-email");
          sessionStorage.removeItem("alljobmitra:verification-email");
        } catch {
          // Authentication has succeeded; storage cleanup is best-effort.
        }
        router.push(returnTo);
      }
    } catch {
      setError("Unable to sign in right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function continueWithGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: getReturnTo() });
    } catch {
      setGoogleLoading(false);
      setError("Google sign-in could not be started. Please try again.");
    }
  }

  return (
    <div className="w-full max-w-[460px] rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[0_18px_50px_rgba(48,36,169,.08)] sm:p-9">
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Welcome back</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Sign in to AllJobMitra</p>
      </div>
      {notice && (
        <p className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700" role="status">
          {notice}
        </p>
      )}
      <form onSubmit={(event) => void submit(event)} className="space-y-4">
        <FormField id="login-email" label="Email address" required floating>
          {(fieldProps) => (
            <TextInput
              {...fieldProps}
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
              autoComplete="email"
              leading={<Mail className="h-4 w-4" aria-hidden="true" />}
            />
          )}
        </FormField>
        <FormField id="login-password" label="Password" required floating>
          {(fieldProps) => (
            <PasswordInput
              {...fieldProps}
              name="password"
              autoComplete="current-password"
              leading={<LockKeyhole className="h-4 w-4" aria-hidden="true" />}
            />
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
            {error === "Verify your email before signing in." && (
              <>
                {" "}
                <Link href="/verify-email" className="font-bold underline">
                  Verify email
                </Link>
              </>
            )}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="button-primary h-12 w-full text-sm disabled:opacity-60"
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
            onClick={() => void continueWithGoogle()}
            disabled={googleLoading}
            className="button-outline h-12 w-full text-sm disabled:opacity-60"
          >
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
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
