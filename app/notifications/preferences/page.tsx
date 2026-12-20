"use client";

import { useState } from "react";

export default function NotificationPreferencesPage() {
  const [message, setMessage] = useState("");
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(Array.from(form.entries()).map(([key, value]) => [key, value === "on"]));
    const response = await fetch("/api/notifications/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    setMessage(result.message || "Preferences saved");
  }
  async function enablePush() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setMessage("Push notifications are unavailable in this browser.");
      return;
    }
    if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
      setMessage("Push configuration is missing.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setMessage("Push notification permission was not granted.");
      return;
    }
    const registration = await navigator.serviceWorker.register("/sw.js");
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    });
    const json = subscription.toJSON();
    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys }),
    });
    setMessage("Push notifications enabled.");
  }
  return (
    <main className="mx-auto min-h-[70vh] max-w-[800px] px-5 py-10 lg:px-8">
      <div className="rounded-[24px] border border-[var(--lavender)] bg-white p-6 shadow-[0_12px_36px_rgba(48,36,169,.06)]">
        <h1 className="text-3xl font-black text-[var(--dark-navy)]">Notification preferences</h1>
        <form onSubmit={save} className="mt-6 space-y-3">
          {[
            ["bookingAlerts", "Booking updates"],
            ["messageAlerts", "New messages"],
            ["jobAlerts", "Job applications"],
            ["interviewAlerts", "Interview updates"],
            ["emailAlerts", "Email notifications"],
            ["pushAlerts", "Push notifications"],
          ].map(([name, label]) => (
            <label
              key={name}
              className="flex items-center justify-between rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-black text-[var(--dark-navy)]"
            >
              <span>{label}</span>
              <input type="checkbox" name={name} defaultChecked className="accent-[var(--primary)]" />
            </label>
          ))}
          <button type="submit" className="h-12 w-full rounded-xl bg-[var(--primary)] text-sm font-black text-white">
            Save preferences
          </button>
        </form>
        <button
          type="button"
          onClick={() => void enablePush()}
          className="mt-3 h-12 w-full rounded-xl border border-[var(--border)] text-sm font-black text-[var(--dark-navy)]"
        >
          Enable browser push
        </button>
        {message && (
          <p
            className="mt-4 rounded-xl bg-[var(--lavender)] px-4 py-3 text-sm font-bold text-[var(--primary)]"
            role="status"
          >
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
