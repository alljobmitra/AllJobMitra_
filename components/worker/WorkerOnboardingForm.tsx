"use client";

import { useEffect, useState } from "react";
import { FormField, SelectField, TextArea, TextInput } from "@/components/ui/FormControls";

type ServiceOption = { id: string; name: string; category?: { name?: string } | null };
type ServicesResponse = { success?: boolean; message?: string; data?: { items?: ServiceOption[] } };
type OnboardingResponse = { success?: boolean; message?: string };

export function WorkerOnboardingForm() {
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loading, setLoading] = useState(false);
  const [serviceError, setServiceError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadServices() {
      setLoadingServices(true);
      setServiceError("");
      try {
        const response = await fetch("/api/services?limit=100", { signal: controller.signal });
        const result = (await response.json()) as ServicesResponse;
        if (!response.ok || !result.success) {
          setServiceError(
            response.status >= 500
              ? "Service options are temporarily unavailable."
              : result.message || "Service options could not be loaded.",
          );
          return;
        }
        setServices(result.data?.items ?? []);
      } catch {
        if (!controller.signal.aborted) {
          setServiceError("We could not load service options. Check your connection and retry.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingServices(false);
      }
    }

    void loadServices();
    return () => controller.abort();
  }, [retry]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const values = new FormData(form);
      const experience = String(values.get("experience") ?? "");
      const response = await fetch("/api/worker/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profession: values.get("profession"),
          bio: values.get("bio"),
          experience: experience ? Number(experience) : undefined,
          city: values.get("city"),
          state: values.get("state"),
          country: "India",
          serviceRadius: Number(values.get("serviceRadius")),
          services: [
            {
              serviceId: values.get("serviceId"),
              startingPrice: Number(values.get("startingPrice")),
              pricingType: values.get("pricingType"),
            },
          ],
        }),
      });
      const result = (await response.json()) as OnboardingResponse;
      if (!response.ok || !result.success) {
        setError(result.message || "Your professional profile could not be saved.");
        return;
      }
      setSuccess(result.message || "Professional profile saved.");
    } catch {
      setError("We could not reach the profile service. Your changes were not confirmed; try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-7">
      <p className="mb-6 text-sm leading-6 text-[var(--muted)]">
        Add the details customers use to discover your services. Service availability and pricing can be updated later.
      </p>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="worker-profession" label="Professional title" required description="For example, plumber or electrician.">
            {(fieldProps) => <TextInput {...fieldProps} name="profession" maxLength={100} />}
          </FormField>
          <FormField id="worker-experience" label="Years of experience">
            {(fieldProps) => <TextInput {...fieldProps} name="experience" type="number" min="0" max="60" inputMode="numeric" />}
          </FormField>
        </div>
        <FormField id="worker-bio" label="About your work" description="Share a brief description of your experience and services.">
          {(fieldProps) => <TextArea {...fieldProps} name="bio" rows={4} maxLength={2000} />}
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="worker-city" label="City">
            {(fieldProps) => <TextInput {...fieldProps} name="city" autoComplete="address-level2" maxLength={100} />}
          </FormField>
          <FormField id="worker-state" label="State">
            {(fieldProps) => <TextInput {...fieldProps} name="state" autoComplete="address-level1" maxLength={100} />}
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="worker-radius" label="Working radius" required description="Choose a service radius from 2 to 50 km.">
            {(fieldProps) => (
              <TextInput {...fieldProps} name="serviceRadius" type="number" min="2" max="50" defaultValue="10" inputMode="numeric" />
            )}
          </FormField>
          <FormField id="worker-service" label="Service offered" required>
            {(fieldProps) => (
              <SelectField {...fieldProps} name="serviceId" required defaultValue="" disabled={loadingServices || services.length === 0}>
                <option value="" disabled>{loadingServices ? "Loading services…" : "Select a service"}</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.category?.name ? `${service.category.name} · ` : ""}{service.name}
                  </option>
                ))}
              </SelectField>
            )}
          </FormField>
        </div>
        {serviceError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">
            <span>{serviceError}</span>
            <button type="button" onClick={() => setRetry((value) => value + 1)} className="min-h-10 rounded-lg border border-[#e5b7b2] px-3 font-semibold hover:bg-white">Retry</button>
          </div>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="worker-price" label="Starting price (₹)" required description="Set a positive starting price for this service.">
            {(fieldProps) => <TextInput {...fieldProps} name="startingPrice" type="number" min="1" step="0.01" inputMode="decimal" />}
          </FormField>
          <FormField id="worker-pricing-type" label="Pricing basis" required>
            {(fieldProps) => (
              <SelectField {...fieldProps} name="pricingType" defaultValue="STARTING">
                <option value="STARTING">Starting from</option>
                <option value="FIXED">Fixed price</option>
                <option value="HOURLY">Per hour</option>
                <option value="INSPECTION">After inspection</option>
                <option value="CUSTOM">Custom quote</option>
              </SelectField>
            )}
          </FormField>
        </div>
        {error ? <p className="rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm text-[var(--error)]" role="alert">{error}</p> : null}
        {success ? <p className="rounded-xl border border-[#c6e8d8] bg-[#f2fbf6] px-4 py-3 text-sm text-[#12633f]" role="status">{success}</p> : null}
        <button type="submit" disabled={loading || loadingServices || services.length === 0} className="min-h-11 w-full rounded-xl bg-[var(--primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          {loading ? "Saving profile…" : "Save professional profile"}
        </button>
      </form>
    </div>
  );
}
