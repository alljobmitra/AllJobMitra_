"use client";

import { useEffect, useState } from "react";
import { FormField, SelectField, TextArea, TextInput } from "@/components/ui/FormControls";

type JobCategory = { id: string; name: string };
type CategoryResponse = { success?: boolean; message?: string; data?: { categories?: JobCategory[] } };
type CreateJobResponse = { success?: boolean; message?: string };

export default function CreateJobPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<JobCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [categoryReload, setCategoryReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCategories() {
      setCategoriesLoading(true);
      setCategoryError("");
      try {
        const response = await fetch("/api/jobs/categories", { signal: controller.signal });
        const result = (await response.json()) as CategoryResponse;
        if (!response.ok || !result.success) {
          setCategoryError(
            response.status >= 500
              ? "Job categories are unavailable. Try again when the service is restored."
              : result.message || "Job categories could not be loaded.",
          );
          return;
        }
        setCategories(result.data?.categories ?? []);
      } catch {
        if (!controller.signal.aborted) {
          setCategoryError("We could not load job categories. Check your connection and try again.");
        }
      } finally {
        if (!controller.signal.aborted) setCategoriesLoading(false);
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, [categoryReload]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const form = new FormData(event.currentTarget);
      const deadlineValue = String(form.get("applicationDeadline") ?? "");
      const deadline = deadlineValue ? new Date(deadlineValue) : null;
      if (deadline && (Number.isNaN(deadline.getTime()) || deadline <= new Date())) {
        setError("Choose an application deadline in the future.");
        return;
      }

      const payload = {
        title: form.get("title"),
        categoryId: form.get("categoryId"),
        description: form.get("description"),
        responsibilities: form.get("responsibilities"),
        requirements: form.get("requirements"),
        qualifications: form.get("qualifications"),
        skills: String(form.get("skills") || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        employmentType: form.get("employmentType"),
        workplaceType: form.get("workplaceType"),
        experienceMin: form.get("experienceMin") ? Number(form.get("experienceMin")) : undefined,
        experienceMax: form.get("experienceMax") ? Number(form.get("experienceMax")) : undefined,
        salaryMin: form.get("salaryMin") ? Number(form.get("salaryMin")) : undefined,
        salaryMax: form.get("salaryMax") ? Number(form.get("salaryMax")) : undefined,
        education: form.get("education"),
        salaryCurrency: "INR",
        openings: Number(form.get("openings") || 1),
        city: form.get("city"),
        state: form.get("state"),
        country: "India",
        applicationDeadline: deadline?.toISOString(),
      };
      const response = await fetch("/api/employer/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as CreateJobResponse;
      if (!response.ok || !result.success) {
        setError(result.message || "Unable to create the job draft. Review the details and try again.");
      } else {
        setMessage(result.message || "Job draft created.");
      }
    } catch {
      setError("We could not reach the job service. Your draft was not confirmed; check your connection and retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-[1000px] px-5 py-10 lg:px-8">
      <div className="rounded-[24px] border border-[var(--lavender)] bg-white p-6 shadow-[0_12px_36px_rgba(48,36,169,.06)] sm:p-8">
        <h1 className="text-3xl font-black text-[var(--dark-navy)]">Create job vacancy</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Create a draft through the validated employer API. A vacancy is only public after publishing.
        </p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="job-title" label="Job title" required>
              {(fieldProps) => <TextInput {...fieldProps} name="title" minLength={3} maxLength={180} placeholder="e.g. Customer support associate" />}
            </FormField>
            <FormField id="job-category" label="Job category" required>
              {(fieldProps) => (
                <SelectField {...fieldProps} name="categoryId" required defaultValue="" disabled={categoriesLoading || categories.length === 0}>
                  <option value="" disabled>
                    {categoriesLoading ? "Loading categories…" : "Select a category"}
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </SelectField>
              )}
            </FormField>
          </div>
          {categoryError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">
              <span>{categoryError}</span>
              <button type="button" onClick={() => setCategoryReload((value) => value + 1)} className="min-h-10 rounded-lg border border-[#e5b7b2] px-3 font-semibold hover:bg-white">
                Retry
              </button>
            </div>
          ) : null}
          <label className="block">
            <span className="mb-2 block text-sm font-black">Job description <span className="text-[var(--error)]" aria-hidden="true">*</span></span>
            <TextArea
              name="description"
              required
              minLength={20}
              maxLength={10000}
              rows={6}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-black">Responsibilities</span>
              <TextArea
                name="responsibilities"
                rows={4}
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Requirements</span>
              <TextArea name="requirements" rows={4} maxLength={5000} />
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-black">Education</span>
            <TextInput name="education" type="text" maxLength={150} placeholder="e.g. Bachelor's degree or equivalent experience" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-black">Qualifications</span>
            <TextArea name="qualifications" rows={3} maxLength={5000} />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label>
              <span className="mb-2 block text-sm font-black">Employment</span>
              <SelectField name="employmentType" required>
                <option value="FULL_TIME">Full-time</option>
                <option value="PART_TIME">Part-time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Internship</option>
                <option value="TEMPORARY">Temporary</option>
                <option value="FREELANCE">Freelance</option>
              </SelectField>
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Workplace</span>
              <SelectField name="workplaceType" required>
                <option value="ON_SITE">On-site</option>
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
              </SelectField>
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Openings</span>
              <TextInput
                name="openings"
                type="number"
                min="1"
                max="1000"
                defaultValue="1"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-black">Skills</span>
              <TextInput
                name="skills"
                type="text"
                placeholder="React, SQL, Communication"
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Application deadline</span>
              <TextInput
                name="applicationDeadline"
                type="datetime-local"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <label>
              <span className="mb-2 block text-sm font-black">Experience from</span>
              <TextInput
                name="experienceMin"
                type="number"
                min="0"
                max="60"
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Experience to</span>
              <TextInput
                name="experienceMax"
                type="number"
                min="0"
                max="60"
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Salary min</span>
              <TextInput
                name="salaryMin"
                type="number"
                min="1"
              />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">Salary max</span>
              <TextInput
                name="salaryMax"
                type="number"
                min="1"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-black">City</span>
              <TextInput name="city" type="text" />
            </label>
            <label>
              <span className="mb-2 block text-sm font-black">State</span>
              <TextInput name="state" type="text" />
            </label>
          </div>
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
            disabled={loading || categoriesLoading || categories.length === 0}
            className="h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-black text-white disabled:opacity-60"
          >
            {loading ? "Creating draft..." : "Create job draft"}
          </button>
        </form>
      </div>
    </main>
  );
}
