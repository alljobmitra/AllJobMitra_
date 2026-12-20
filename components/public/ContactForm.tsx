"use client";

import { useState } from "react";

type ContactResult = {
  success?: boolean;
  message?: string;
  reference?: string;
};

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    setSuccess("");

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ContactResult;
      if (!response.ok || !result.success) {
        setError(result.message || "We could not submit your message. Please try again.");
        return;
      }
      setSuccess(
        result.reference
          ? `Your support request was recorded. Reference: ${result.reference}.`
          : result.message || "Your message was sent to the configured support inbox.",
      );
      form.reset();
    } catch {
      setError("We could not reach the support service. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_8px_24px_rgba(30,34,72,.04)] sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold text-[var(--dark-navy)]">
          Your name
          <input name="name" required maxLength={100} autoComplete="name" className="mt-2 h-11 w-full rounded-lg border border-[var(--border)] px-3 font-normal outline-none focus:border-[var(--primary)]" />
        </label>
        <label className="text-sm font-bold text-[var(--dark-navy)]">
          Email address
          <input name="email" required type="email" maxLength={254} autoComplete="email" className="mt-2 h-11 w-full rounded-lg border border-[var(--border)] px-3 font-normal outline-none focus:border-[var(--primary)]" />
        </label>
      </div>
      <label className="block text-sm font-bold text-[var(--dark-navy)]">
        What do you need help with?
        <select name="category" required defaultValue="" className="mt-2 h-11 w-full rounded-lg border border-[var(--border)] bg-white px-3 font-normal outline-none focus:border-[var(--primary)]">
          <option value="" disabled>Select a support topic</option>
          <option value="customer">Customer service or booking</option>
          <option value="worker">Professional account or service request</option>
          <option value="employer">Employer account or recruitment</option>
          <option value="verification">Account verification</option>
          <option value="job_application">Job search or application</option>
          <option value="payment">Payment or refund</option>
          <option value="dispute">Dispute or complaint</option>
          <option value="other">Something else</option>
        </select>
      </label>
      <label className="block text-sm font-bold text-[var(--dark-navy)]">
        Subject
        <input name="subject" required minLength={4} maxLength={150} className="mt-2 h-11 w-full rounded-lg border border-[var(--border)] px-3 font-normal outline-none focus:border-[var(--primary)]" />
      </label>
      <label className="block text-sm font-bold text-[var(--dark-navy)]">
        Message
        <textarea name="message" required minLength={15} maxLength={4000} rows={6} className="mt-2 w-full resize-y rounded-lg border border-[var(--border)] px-3 py-2 font-normal leading-6 outline-none focus:border-[var(--primary)]" />
      </label>
      <label className="pointer-events-none absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
        Leave this field blank
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p> : null}
      {success ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{success}</p> : null}
      <button type="submit" disabled={busy} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-sm font-extrabold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-wait disabled:opacity-65 sm:w-auto">
        {busy ? "Sending your message..." : "Send message"}
      </button>
      <p className="text-xs leading-5 text-[var(--muted)]">Please do not include passwords, payment card details, or identity documents in this message.</p>
    </form>
  );
}
