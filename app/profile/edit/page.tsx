"use client";

import { useState } from "react";

export default function EditProfilePage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      headline: form.get("headline"),
      professionalSummary: form.get("professionalSummary"),
      currentJobTitle: form.get("currentJobTitle"),
      experience: form.get("experience") ? Number(form.get("experience")) : undefined,
      city: form.get("city"),
      state: form.get("state"),
      country: "India",
      skills: String(form.get("skills") || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      languages: String(form.get("languages") || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      profileVisibility: form.get("profileVisibility"),
    };
    try {
      const response = await fetch("/api/job-seeker/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.message || "Unable to save profile. Review your details and retry.");
        return;
      }
      setMessage(result.message || "Profile saved.");
    } catch {
      setError("We could not reach the profile service. Your changes were not confirmed; try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-[900px] px-5 py-10 lg:px-8">
      <div className="rounded-[24px] border border-[var(--lavender)] bg-white p-6 shadow-[0_12px_36px_rgba(48,36,169,.06)] sm:p-8">
        <h1 className="text-3xl font-black text-[var(--dark-navy)]">Edit professional profile</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Your details are saved directly to your AllJobMitra account.</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-black">Professional headline</span>
              <input
                name="headline"
                className="h-12 w-full rounded-xl border border-[var(--border)] px-3 outline-none focus:border-[var(--primary)]"
                placeholder="Software engineer | 5 years experience"
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Current job title</span>
              <input
                name="currentJobTitle"
                className="h-12 w-full rounded-xl border border-[var(--border)] px-3 outline-none focus:border-[var(--primary)]"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-black">Professional summary</span>
            <textarea
              name="professionalSummary"
              rows={5}
              className="w-full rounded-xl border border-[var(--border)] p-3 text-sm outline-none focus:border-[var(--primary)]"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label>
              <span className="mb-2 block text-sm font-black">Experience</span>
              <input
                name="experience"
                type="number"
                min="0"
                max="60"
                className="h-12 w-full rounded-xl border border-[var(--border)] px-3"
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">City</span>
              <input name="city" className="h-12 w-full rounded-xl border border-[var(--border)] px-3" />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">State</span>
              <input name="state" className="h-12 w-full rounded-xl border border-[var(--border)] px-3" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-black">Skills</span>
              <input
                name="skills"
                className="h-12 w-full rounded-xl border border-[var(--border)] px-3"
                placeholder="React, SQL, Communication"
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Languages</span>
              <input
                name="languages"
                className="h-12 w-full rounded-xl border border-[var(--border)] px-3"
                placeholder="English, Hindi"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-black">Profile visibility</span>
            <select name="profileVisibility" className="h-12 w-full rounded-xl border border-[var(--border)] px-3">
              <option value="PRIVATE">Private</option>
              <option value="EMPLOYERS">Visible to employers</option>
              <option value="PUBLIC">Public</option>
            </select>
          </label>
          {error ? (
            <p className="rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">
              {error}
            </p>
          ) : null}
          {message && (
            <p
              className="rounded-xl border border-[#c6e8d8] bg-[#f2fbf6] px-4 py-3 text-sm font-semibold text-[#12633f]"
              role="status"
            >
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-black text-white disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save profile"}
          </button>
        </form>
      </div>
    </main>
  );
}
