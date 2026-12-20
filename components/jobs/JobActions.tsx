"use client";

import Link from "next/link";
import { useState } from "react";

type ActionResponse = {
  success?: boolean;
  message?: string;
};

export function JobActions({ jobId, jobPath }: { jobId: string; jobPath: string }) {
  const [busy, setBusy] = useState<"apply" | "save" | null>(null);
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [message, setMessage] = useState("");
  const [authRequired, setAuthRequired] = useState(false);
  const signInHref = `/login?callbackUrl=${encodeURIComponent(jobPath)}`;

  async function sendAction(action: "apply" | "save") {
    setBusy(action);
    setMessage("");
    setAuthRequired(false);
    try {
      const response = await fetch(`/api/jobs/${encodeURIComponent(jobId)}/${action}`, {
        method: action === "apply" ? "POST" : saved ? "DELETE" : "POST",
        headers: action === "apply" ? { "Content-Type": "application/json" } : undefined,
        body: action === "apply" ? "{}" : undefined,
      });
      const result = (await response.json()) as ActionResponse;
      if (response.status === 401) {
        setAuthRequired(true);
        setMessage("Sign in to save jobs or submit an application.");
      } else if (!response.ok || !result.success) {
        setMessage(result.message || "This action could not be completed. Please try again.");
      } else if (action === "apply") {
        setApplied(true);
        setMessage("Your application was submitted.");
      } else {
        setSaved((value) => !value);
        setMessage(saved ? "Job removed from saved jobs." : "Job saved to your account.");
      }
    } catch {
      setMessage("We could not reach the job service. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void sendAction("apply")}
        disabled={busy !== null || applied}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] text-sm font-black text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {busy === "apply" ? "Submitting..." : applied ? "Application submitted" : "Apply now"}
      </button>
      <button
        type="button"
        onClick={() => void sendAction("save")}
        disabled={busy !== null}
        className="mt-2 flex h-11 w-full items-center justify-center rounded-xl border border-[var(--border)] bg-white text-sm font-bold text-[var(--dark-navy)] transition hover:border-[#c5c1f6] disabled:opacity-65"
      >
        {busy === "save" ? "Saving..." : saved ? "Remove saved job" : "Save job"}
      </button>
      {message ? <p role={authRequired ? "status" : "status"} className="mt-3 text-xs leading-5 text-[var(--muted)]">{message}</p> : null}
      {authRequired ? <Link href={signInHref} className="mt-2 inline-flex text-sm font-bold text-[var(--primary)]">Sign in to continue</Link> : null}
      {applied ? <Link href="/job-seeker/applications" className="mt-2 inline-flex text-sm font-bold text-[var(--primary)]">Track your application</Link> : null}
    </div>
  );
}
