"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FormField, SelectField, TextArea, TextInput } from "@/components/ui/FormControls";

type ServiceOption = { id: string; name: string; price: string };
type AddressOption = { id: string; label: string; addressLine: string; city: string; state: string; isDefault: boolean };
type AddressesResponse = { success?: boolean; message?: string; data?: { addresses?: AddressOption[] } };
type BookingResponse = { success?: boolean; message?: string; data?: { id?: string; bookingReference?: string } };

export function ServiceRequestForm({
  workerProfileId,
  services,
  returnPath,
}: {
  workerProfileId: string;
  services: ServiceOption[];
  returnPath: string;
}) {
  const [addresses, setAddresses] = useState<AddressOption[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const idempotencyKey = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/customer/addresses")
      .then(async (response) => {
        const result = (await response.json()) as AddressesResponse;
        if (!active) return;
        if (response.status === 401) {
          setAuthRequired(true);
          setMessage("Sign in to request a service. You will need a saved service address.");
        } else if (!response.ok || !result.success) {
          setError(result.message || "Saved addresses could not be loaded.");
        } else {
          setAddresses(result.data?.addresses ?? []);
        }
      })
      .catch(() => {
        if (active) setError("We could not load your saved addresses. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setLoadingAddresses(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitting(true);
    setMessage("");
    setError("");
    setAuthRequired(false);
    const values = new FormData(form);
    const localDate = String(values.get("scheduledAt") ?? "");
    const scheduledAt = new Date(localDate);
    if (!localDate || Number.isNaN(scheduledAt.getTime()) || scheduledAt.getTime() <= Date.now()) {
      setError("Choose a valid future date and time for the service.");
      setSubmitting(false);
      return;
    }
    idempotencyKey.current ??= crypto.randomUUID();

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerProfileId,
          serviceId: values.get("serviceId"),
          customerAddressId: values.get("customerAddressId"),
          description: values.get("description"),
          scheduledAt: scheduledAt.toISOString(),
          estimatedDuration: Number(values.get("estimatedDuration")),
          idempotencyKey: idempotencyKey.current,
        }),
      });
      const result = (await response.json()) as BookingResponse;
      if (response.status === 401) {
        setAuthRequired(true);
        setMessage("Sign in with a customer-enabled account to send this request.");
      } else if (!response.ok || !result.success) {
        setError(result.message || "The service request could not be submitted.");
      } else if (result.data?.id) {
        setBookingId(result.data.id);
        setMessage(`Request created${result.data.bookingReference ? ` (${result.data.bookingReference})` : ""}.`);
        form.reset();
      } else {
        setError("The booking was created, but its details could not be loaded. Check your bookings.");
      }
    } catch {
      setError("We could not reach the booking service. Your request may not have been submitted; please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--lavender)] bg-white p-5 shadow-[0_8px_24px_rgba(30,34,72,.04)] sm:p-6">
      <h2 className="text-lg font-black text-[var(--dark-navy)]">Request this professional</h2>
      <p className="mt-1 text-sm leading-6 text-[var(--muted)]">Choose a listed service, a saved address, and a preferred time. Your request begins in the requested state.</p>
      {loadingAddresses ? <p className="mt-4 text-sm text-[var(--muted)]" role="status">Loading your saved addresses…</p> : null}
      {!loadingAddresses && !authRequired && addresses.length === 0 ? (
        <div className="mt-4 rounded-xl bg-[var(--background)] p-4 text-sm leading-6 text-[var(--muted)]">
          Add a customer service address before requesting a booking. <Link href="/customer/addresses" className="font-bold text-[var(--primary)]">Manage addresses</Link>
        </div>
      ) : null}
      {!loadingAddresses && services.length === 0 ? <p className="mt-4 text-sm leading-6 text-[var(--muted)]">This professional has not added an active service for booking yet.</p> : null}
      {addresses.length > 0 && services.length > 0 && !bookingId ? (
        <form onSubmit={submit} className="mt-4 space-y-3">
          <FormField id="booking-service" label="Service" required>
            {(fieldProps) => (
              <SelectField {...fieldProps} name="serviceId" defaultValue="">
                <option value="" disabled>Choose a service</option>
                {services.map((service) => <option key={service.id} value={service.id}>{service.name} · from ₹{service.price}</option>)}
              </SelectField>
            )}
          </FormField>
          <FormField id="booking-address" label="Service address" required>
            {(fieldProps) => (
              <SelectField {...fieldProps} name="customerAddressId" defaultValue="">
                <option value="" disabled>Choose a saved address</option>
                {addresses.map((address) => <option key={address.id} value={address.id}>{address.label} · {address.addressLine}, {address.city}</option>)}
              </SelectField>
            )}
          </FormField>
          <FormField id="booking-time" label="Preferred date and time" required>
            {(fieldProps) => (
              <TextInput
                {...fieldProps}
                name="scheduledAt"
                required
                type="datetime-local"
              />
            )}
          </FormField>
          <FormField id="booking-description" label="Describe the work" required description="Include the issue and any useful details.">
            {(fieldProps) => <TextArea {...fieldProps} name="description" required minLength={10} maxLength={2000} rows={4} />}
          </FormField>
          <FormField id="booking-duration" label="Estimated time">
            {(fieldProps) => (
              <SelectField {...fieldProps} name="estimatedDuration" defaultValue="60">
                <option value="30">About 30 minutes</option><option value="60">About 1 hour</option><option value="120">About 2 hours</option><option value="240">About 4 hours</option>
              </SelectField>
            )}
          </FormField>
          <button type="submit" disabled={submitting || loadingAddresses} className="flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-black text-white disabled:opacity-60">
            {submitting ? "Sending request..." : "Send service request"}
          </button>
        </form>
      ) : null}
      {error ? <p role="alert" className="mt-3 rounded-xl border border-[#f1d2cf] bg-[#fff8f7] px-4 py-3 text-sm leading-6 text-[var(--error)]">{error}</p> : null}
      {message ? <p role="status" className="mt-3 rounded-xl border border-[#e4e2f5] bg-[#f7f6ff] px-4 py-3 text-sm leading-6 text-[var(--dark-navy)]">{message}</p> : null}
      {authRequired ? <Link href={`/login?callbackUrl=${encodeURIComponent(returnPath)}`} className="mt-3 inline-flex text-sm font-bold text-[var(--primary)]">Sign in to continue</Link> : null}
      {bookingId ? <Link href={`/track/${bookingId}`} className="mt-3 inline-flex text-sm font-bold text-[var(--primary)]">View booking details</Link> : null}
      {addresses.length === 0 && !authRequired ? <Link href="/customer/addresses" className="mt-3 inline-flex text-sm font-bold text-[var(--primary)]">Add a service address</Link> : null}
    </section>
  );
}
