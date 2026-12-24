"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormField, TextInput } from "@/components/ui/FormControls";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let savedEmail = "";
    let initialMessage = "";
    try {
      savedEmail =
        sessionStorage.getItem("alljobmitra:verification-email") ??
        sessionStorage.getItem("alljobmitra:login-email") ??
        "";

      const emailStatus = sessionStorage.getItem("alljobmitra:verification-email-status");
      if (emailStatus) {
        sessionStorage.removeItem("alljobmitra:verification-email-status");
        initialMessage =
          emailStatus === "sent"
            ? "Account created. Enter the verification code sent to your email."
            : "Account created. Email delivery needs attention; you can request a new verification code below.";
      }
    } catch {
      // The user can enter their email manually if browser storage is unavailable.
    }
    const timeout = window.setTimeout(() => {
      setEmail(savedEmail);
      if (initialMessage) setMessage(initialMessage);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!verified) return;
    const timeout = window.setTimeout(() => router.replace("/login?verified=1"), 1200);
    return () => window.clearTimeout(timeout);
  }, [router, verified]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage("");
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), otp: form.get("otp") }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) setError(result.message || "Unable to verify your email.");
      else {
        const verifiedEmail = String(form.get("email") ?? "");
        setMessage("Email verified. Redirecting you to sign in…");
        setVerified(true);
        try {
          sessionStorage.setItem("alljobmitra:login-email", verifiedEmail);
          sessionStorage.removeItem("alljobmitra:verification-email");
        } catch {
          // The user can still sign in by entering the address manually.
        }
      }
    } catch {
      setError("Unable to verify your email right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function resendCode(event: React.MouseEvent<HTMLButtonElement>) {
    if (loading) return;
    const form = event.currentTarget.form;
    const email = form ? new FormData(form).get("email") : null;
    if (typeof email !== "string" || !email.trim()) {
      setError("Enter your email address before requesting another code.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) setError(result.message || "Unable to resend the verification code.");
      else setMessage(result.message || "A new verification code has been sent.");
    } catch {
      setError("Unable to resend the code right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-7 shadow-sm">
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Verify email</h1>
        <div className="mt-6">
          <FormField id="verify-email" label="Email address" required>
            {(fieldProps) => (
              <TextInput
                {...fieldProps}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
                required
              />
            )}
          </FormField>
        </div>
        <div className="mt-4">
          <FormField id="verify-code" label="Six-digit code" required description="Enter the verification code sent to your email.">
            {(fieldProps) => <TextInput {...fieldProps} name="otp" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} required />}
          </FormField>
        </div>
        <button disabled={loading || verified} className="mt-5 h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">
          {loading ? "Verifying…" : "Verify email"}
        </button>
        <button
          type="button"
          onClick={(event) => void resendCode(event)}
          disabled={loading || verified}
          className="mt-3 h-11 w-full rounded-xl border border-[var(--border)] text-sm font-semibold text-[var(--dark-navy)] disabled:cursor-wait disabled:opacity-60"
        >
          Resend verification code
        </button>
        {error && <p className="mt-4 rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">{error}</p>}
        {message && (
          <p className="mt-4 rounded-xl border border-[#e4e2f5] bg-[#f7f6ff] px-4 py-3 text-sm text-[var(--dark-navy)]" role="status">
            {message}
          </p>
        )}
        <p className="mt-5 text-center text-sm text-[var(--muted)]">
          <Link href="/login" className="font-bold text-[var(--primary)]">Back to login</Link>
        </p>
      </form>
    </div>
  );
}
