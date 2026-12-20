"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FormField } from "@/components/ui/FormControls";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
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
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: form.get("password"),
          confirmPassword: form.get("confirmPassword"),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) setError(result.message || "Unable to reset your password.");
      else setMessage(result.message || "Password reset successfully.");
    } catch {
      setError("Unable to reset your password right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-7 shadow-sm">
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Reset password</h1>
        {!token ? <p className="mt-5 text-sm text-[var(--error)]" role="alert">This reset link is missing its token. Request a new link to continue.</p> : null}
        <div className="mt-6">
          <FormField id="reset-password" label="New password" required description="Use at least 8 characters.">
            {(fieldProps) => (
              <PasswordInput
                {...fieldProps}
                name="password"
                autoComplete="new-password"
                minLength={8}
                required
                disabled={!token || loading}
                onChange={(event) => syncPasswordConfirmation(event.currentTarget.form)}
              />
            )}
          </FormField>
        </div>
        <div className="mt-4">
          <FormField id="reset-confirm-password" label="Confirm password" required>
            {(fieldProps) => (
              <PasswordInput
                {...fieldProps}
                name="confirmPassword"
                autoComplete="new-password"
                minLength={8}
                required
                disabled={!token || loading}
                onChange={(event) => syncPasswordConfirmation(event.currentTarget.form)}
              />
            )}
          </FormField>
        </div>
        <button disabled={!token || loading} className="mt-5 h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Resetting password…" : "Reset password"}
        </button>
        {error ? <p className="mt-4 rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">{error}</p> : null}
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

function syncPasswordConfirmation(form: HTMLFormElement | null) {
  const password = form?.elements.namedItem("password");
  const confirmation = form?.elements.namedItem("confirmPassword");
  if (password instanceof HTMLInputElement && confirmation instanceof HTMLInputElement) {
    confirmation.setCustomValidity(
      confirmation.value && confirmation.value !== password.value ? "Passwords do not match." : "",
    );
  }
}
