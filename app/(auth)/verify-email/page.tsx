"use client";

import Link from "next/link";
import { useState } from "react";
import { FormField, TextInput } from "@/components/ui/FormControls";

export default function VerifyEmailPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      else setMessage(result.message || "Email verified successfully.");
    } catch {
      setError("Unable to verify your email right now. Please try again.");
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
            {(fieldProps) => <TextInput {...fieldProps} name="email" type="email" autoComplete="email" maxLength={254} required />}
          </FormField>
        </div>
        <div className="mt-4">
          <FormField id="verify-code" label="Six-digit code" required description="Enter the verification code sent to your email.">
            {(fieldProps) => <TextInput {...fieldProps} name="otp" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} required />}
          </FormField>
        </div>
        <button disabled={loading} className="mt-5 h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">
          {loading ? "Verifying…" : "Verify email"}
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
