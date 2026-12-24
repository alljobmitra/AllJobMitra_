"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormField, TextInput } from "@/components/ui/FormControls";
import { PasswordInput } from "@/components/ui/PasswordInput";

const roles = [
  { value: "CUSTOMER", title: "Find local services", description: "Hire professionals nearby" },
  { value: "WORKER", title: "Offer professional services", description: "Receive local work requests" },
  { value: "JOB_SEEKER", title: "Find a job", description: "Discover career opportunities" },
  { value: "EMPLOYER", title: "Hire employees", description: "Post vacancies and manage hiring" },
];

export function RegisterForm({ googleAvailable }: { googleAvailable: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState("CUSTOMER");
  const [termsAccepted, setTermsAccepted] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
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
      const result: unknown = await response.json();
      if (!response.ok) {
        setError(getFirstFieldError(result) || getResponseMessage(result) || "Unable to create account");
      } else {
        const emailStatus = getEmailStatus(result);
        try {
          sessionStorage.setItem("alljobmitra:verification-email", String(form.get("email") ?? ""));
          sessionStorage.setItem("alljobmitra:verification-email-status", emailStatus ?? "not_configured");
        } catch {
          // Verification remains available; the user can enter their email on the next page.
        }
        router.push("/verify-email");
      }
    } catch {
      setError("Unable to create your account right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function continueWithGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: "/dashboard" });
    } catch {
      setGoogleLoading(false);
      setError("Google sign-up could not be started. Please try again.");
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
          <FormField id="register-name" label="Full name" required floating>
            {(fieldProps) => <TextInput {...fieldProps} name="name" autoComplete="name" maxLength={100} />}
          </FormField>
          <FormField id="register-phone" label="Phone number" required floating>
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
          floating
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
            floating
            description="Use at least 10 characters with uppercase, lowercase, a number, and a symbol."
          >
            {(fieldProps) => (
              <PasswordInput
                {...fieldProps}
                name="password"
                autoComplete="new-password"
                minLength={10}
                onChange={(event) => syncPasswordConfirmation(event.currentTarget.form)}
              />
            )}
          </FormField>
          <FormField id="register-confirm-password" label="Confirm password" required floating>
            {(fieldProps) => (
              <PasswordInput
                {...fieldProps}
                name="confirmPassword"
                autoComplete="new-password"
                minLength={10}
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
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  checked={selectedRole === role.value}
                  onChange={() => setSelectedRole(role.value)}
                  required
                  className="mt-1 accent-[var(--primary)]"
                />
                <span>
                  <span className="block text-sm font-bold">{role.title}</span>
                  <span className="mt-1 block text-xs text-[var(--muted)]">{role.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-2 text-sm text-[var(--muted)]">
          <input
            name="terms"
            type="checkbox"
            checked={termsAccepted}
            onChange={(event) => setTermsAccepted(event.currentTarget.checked)}
            required
            className="mt-1 accent-[var(--primary)]"
          />
          <span>I accept the terms and conditions and privacy policy.</span>
        </label>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="button-primary h-12 w-full text-sm disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      {googleAvailable && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-[var(--muted)]">
            <span className="h-px flex-1 bg-[var(--border)]" />
            or create a customer account
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>
          <button
            type="button"
            onClick={() => void continueWithGoogle()}
            disabled={googleLoading || !termsAccepted || selectedRole !== "CUSTOMER"}
            className="button-outline h-12 w-full text-sm disabled:opacity-60"
          >
            {googleLoading ? "Connecting to Google..." : "Sign up with Google"}
          </button>
          {selectedRole !== "CUSTOMER" && (
            <p className="mt-2 text-center text-xs text-[var(--muted)]">
              Google sign-up creates a customer account. Use email sign-up for the selected role.
            </p>
          )}
        </>
      )}
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-[var(--primary)]">
          Sign in
        </Link>
      </p>
    </div>
  );
}

function getFirstFieldError(response: unknown) {
  if (!isRecord(response) || !isRecord(response.errors)) return undefined;
  for (const fieldErrors of Object.values(response.errors)) {
    if (!Array.isArray(fieldErrors)) continue;
    const message = fieldErrors.find((fieldError): fieldError is string => typeof fieldError === "string");
    if (message) return message;
  }
  return undefined;
}

function getResponseMessage(response: unknown) {
  return isRecord(response) && typeof response.message === "string" ? response.message : undefined;
}

function getEmailStatus(response: unknown) {
  return isRecord(response) && isRecord(response.data) && typeof response.data.emailStatus === "string"
    ? response.data.emailStatus
    : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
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
