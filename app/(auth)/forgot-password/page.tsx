"use client";
import Link from "next/link";
import { useState } from "react";
import { FormField, TextInput } from "@/components/ui/FormControls";

export default function ForgotPasswordPage() {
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
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email") }),
      });
      const result = await response.json();
      if (result.success) setMessage(result.message || "If the account exists, a reset link has been sent.");
      else setError(result.message || "Unable to submit your request. Please try again.");
    } catch {
      setError("Unable to submit your request right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-7 shadow-sm">
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Forgot password</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">We will send a reset link if the account exists.</p>
        <div className="mt-6">
          <FormField id="forgot-email" label="Email address" required>
            {(fieldProps) => <TextInput {...fieldProps} name="email" type="email" autoComplete="email" maxLength={254} required />}
          </FormField>
        </div>
        <button disabled={loading} className="mt-5 h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">
          {loading ? "Sending request…" : "Send reset link"}
        </button>
        {error && <p className="mt-4 rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">{error}</p>}
        {message && (
          <p className="mt-4 rounded-xl border border-[#e4e2f5] bg-[#f7f6ff] px-4 py-3 text-sm text-[var(--dark-navy)]" role="status">
            {message}
          </p>
        )}
        <p className="mt-5 text-center text-sm text-[var(--muted)]">
          Remember your password? <Link href="/login" className="font-bold text-[var(--primary)]">Back to login</Link>
        </p>
      </form>
    </div>
  );
}
