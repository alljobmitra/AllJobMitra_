"use client";

import Link from "next/link";
import { useState } from "react";
import { FormField, TextInput } from "@/components/ui/FormControls";
import { PasswordInput } from "@/components/ui/PasswordInput";

const roles = [
  { value: "CUSTOMER", title: "Find local services", description: "Hire professionals nearby" },
  { value: "WORKER", title: "Offer professional services", description: "Receive local work requests" },
  { value: "JOB_SEEKER", title: "Find a job", description: "Discover career opportunities" },
  { value: "EMPLOYER", title: "Hire employees", description: "Post vacancies and manage hiring" },
];

export function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          phone: form.get("phone"),
          password: form.get("password"),
          confirmPassword: form.get("confirmPassword"),
          role: form.get("role"),
          termsAccepted: form.get("terms") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok) setError(result.message || "Unable to create account");
      else if (result.data?.emailStatus === "sent")
        setMessage("Account created. Check your email for the verification code.");
      else setMessage("Account created. Email delivery is not configured.");
    } catch {
      setError("Unable to create your account right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[680px] rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[0_18px_50px_rgba(48,36,169,.08)] sm:p-9">
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Join AllJobMitra</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Connect with opportunities, skilled professionals, and businesses through one platform.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="register-name" label="Full name" required>
            {(fieldProps) => <TextInput {...fieldProps} name="name" autoComplete="name" maxLength={100} />}
          </FormField>
          <FormField id="register-phone" label="Phone number" required>
            {(fieldProps) => (
              <TextInput
                {...fieldProps}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={30}
                placeholder="+91 98765 43210"
              />
            )}
          </FormField>
        </div>
        <FormField
          id="register-email"
          label="Email address"
          required
          description="Used for account communication and sign-in."
        >
          {(fieldProps) => (
            <TextInput
              {...fieldProps}
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              placeholder="name@example.com"
            />
          )}
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="register-password"
            label="Password"
            required
            description="Use at least 8 characters."
          >
            {(fieldProps) => (
              <PasswordInput
                {...fieldProps}
                name="password"
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => syncPasswordConfirmation(event.currentTarget.form)}
              />
            )}
          </FormField>
          <FormField id="register-confirm-password" label="Confirm password" required>
            {(fieldProps) => (
              <PasswordInput
                {...fieldProps}
                name="confirmPassword"
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => syncPasswordConfirmation(event.currentTarget.form)}
              />
            )}
          </FormField>
        </div>
        <fieldset>
          <legend className="mb-3 text-sm font-bold">I want to</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {roles.map((role) => (
              <label
                key={role.value}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] p-3 has-[:checked]:border-[var(--primary)] has-[:checked]:bg-[var(--lavender)]"
              >
                <input type="radio" name="role" value={role.value} required className="mt-1 accent-[var(--primary)]" />
                <span>
                  <span className="block text-sm font-bold">{role.title}</span>
                  <span className="mt-1 block text-xs text-[var(--muted)]">{role.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-2 text-sm text-[var(--muted)]">
          <input name="terms" type="checkbox" required className="mt-1 accent-[var(--primary)]" />
          <span>I accept the terms and conditions and privacy policy.</span>
        </label>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700" role="status">
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-bold text-white hover:bg-[var(--primary-dark)] disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-[var(--primary)]">
          Sign in
        </Link>
      </p>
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
