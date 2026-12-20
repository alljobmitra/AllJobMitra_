"use client";

import { useEffect, useState } from "react";
import { FormField, SelectField, TextArea, TextInput } from "@/components/ui/FormControls";

type Company = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  website: string | null;
  industry: string | null;
  companySize: string | null;
  headquarters: string | null;
  logoUrl: string | null;
};
type CompanyResponse = { success?: boolean; message?: string; data?: { company?: Company | null; id?: string } };

export function CompanyProfileForm() {
  const [company, setCompany] = useState<Company | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCompany() {
      setLoadingProfile(true);
      setError("");
      try {
        const response = await fetch("/api/employer/company", { signal: controller.signal });
        const result = (await response.json()) as CompanyResponse;
        if (!response.ok || !result.success) {
          setError(result.message || "Company details could not be loaded.");
          return;
        }
        setCompany(result.data?.company ?? null);
      } catch {
        if (!controller.signal.aborted) setError("We could not load company details. Check your connection and retry.");
      } finally {
        if (!controller.signal.aborted) setLoadingProfile(false);
      }
    }

    void loadCompany();
    return () => controller.abort();
  }, [retry]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const values = new FormData(event.currentTarget);
      const readText = (key: string) => String(values.get(key) ?? "").trim();
      const name = readText("name");
      const suppliedSlug = readText("slug");
      const slug = suppliedSlug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const payload = {
        name,
        slug,
        description: readText("description"),
        website: readText("website"),
        industry: readText("industry"),
        companySize: readText("companySize"),
        headquarters: readText("headquarters"),
        logoUrl: readText("logoUrl"),
      };
      const response = await fetch("/api/employer/company", {
        method: company ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as CompanyResponse;
      if (!response.ok || !result.success) {
        setError(result.message || "Company details could not be saved.");
        return;
      }
      if (!company) {
        if (!result.data?.id) {
          setError("The company was created, but its details could not be confirmed. Reload the profile before making changes.");
          setRetry((value) => value + 1);
          return;
        }
        setCompany({ id: result.data.id, ...payload, description: payload.description || null, website: payload.website || null, industry: payload.industry || null, companySize: payload.companySize || null, headquarters: payload.headquarters || null, logoUrl: payload.logoUrl || null });
      } else {
        setCompany({ ...company, ...payload, description: payload.description || null, website: payload.website || null, industry: payload.industry || null, companySize: payload.companySize || null, headquarters: payload.headquarters || null, logoUrl: payload.logoUrl || null });
      }
      setSuccess(result.message || "Company profile saved.");
    } catch {
      setError("We could not reach the company service. Your changes were not confirmed; try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-7">
      {loadingProfile ? <p className="text-sm text-[var(--muted)]" role="status">Loading company profile…</p> : null}
      {!loadingProfile && error && !company ? (
        <div className="rounded-xl border border-[#f1d2cf] bg-[#fff8f7] p-4 text-sm text-[var(--error)]" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-3 min-h-10 rounded-lg border border-[#e5b7b2] px-3 font-semibold hover:bg-white">Retry</button>
        </div>
      ) : null}
      {!loadingProfile && (!error || company) ? (
        <>
          <p className="mb-6 text-sm leading-6 text-[var(--muted)]">
            {company ? "Update the company information shown to candidates." : "Create the company profile connected to your employer account."}
            {" "}Logo images can be linked by URL; this profile workflow does not upload files.
          </p>
          <form key={company?.id ?? "new-company"} onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="company-name" label="Company name" required>
                {(fieldProps) => <TextInput {...fieldProps} name="name" defaultValue={company?.name ?? ""} minLength={2} maxLength={150} />}
              </FormField>
              <FormField id="company-slug" label="Company web address" description="Leave blank to create it from the company name. Use lowercase letters, numbers, and hyphens.">
                {(fieldProps) => <TextInput {...fieldProps} name="slug" defaultValue={company?.slug ?? ""} maxLength={160} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="example-company" />}
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="company-industry" label="Industry">
                {(fieldProps) => <TextInput {...fieldProps} name="industry" defaultValue={company?.industry ?? ""} maxLength={100} />}
              </FormField>
              <FormField id="company-size" label="Company size">
                {(fieldProps) => (
                  <SelectField {...fieldProps} name="companySize" defaultValue={company?.companySize ?? ""}>
                    <option value="">Select a size</option>
                    <option value="1-10">1–10 employees</option>
                    <option value="11-50">11–50 employees</option>
                    <option value="51-200">51–200 employees</option>
                    <option value="201-500">201–500 employees</option>
                    <option value="501+">501+ employees</option>
                  </SelectField>
                )}
              </FormField>
            </div>
            <FormField id="company-description" label="Company description">
              {(fieldProps) => <TextArea {...fieldProps} name="description" rows={5} maxLength={5000} defaultValue={company?.description ?? ""} />}
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="company-website" label="Website">
                {(fieldProps) => <TextInput {...fieldProps} name="website" type="url" maxLength={2048} defaultValue={company?.website ?? ""} placeholder="https://example.com" />}
              </FormField>
              <FormField id="company-headquarters" label="Headquarters">
                {(fieldProps) => <TextInput {...fieldProps} name="headquarters" maxLength={200} defaultValue={company?.headquarters ?? ""} placeholder="City, State" />}
              </FormField>
            </div>
            <FormField id="company-logo" label="Company logo URL" description="Use a publicly accessible image URL.">
              {(fieldProps) => <TextInput {...fieldProps} name="logoUrl" type="url" maxLength={2048} defaultValue={company?.logoUrl ?? ""} placeholder="https://example.com/logo.png" />}
            </FormField>
            {error ? <p className="rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">{error}</p> : null}
            {success ? <p className="rounded-xl border border-[#c6e8d8] bg-[#f2fbf6] px-4 py-3 text-sm text-[#12633f]" role="status">{success}</p> : null}
            <button type="submit" disabled={loading} className="min-h-11 w-full rounded-xl bg-[var(--primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-wait disabled:opacity-60 sm:w-auto">
              {loading ? "Saving company…" : company ? "Save company profile" : "Create company profile"}
            </button>
          </form>
        </>
      ) : null}
    </div>
  );
}
