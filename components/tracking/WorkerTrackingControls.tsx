"use client";

import { useEffect, useRef, useState } from "react";

export function WorkerTrackingControls({ bookingId }: { bookingId: string }) {
  const [status, setStatus] = useState("STOPPED");
  const [message, setMessage] = useState("");
  const watcher = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (watcher.current !== null) navigator.geolocation.clearWatch(watcher.current);
    },
    [],
  );

  async function start() {
    if (!("geolocation" in navigator)) {
      setMessage("Browser geolocation is unavailable.");
      return;
    }
    const startResponse = await fetch(`/api/bookings/${bookingId}/location/start`, { method: "POST" });
    const startResult = await startResponse.json();
    if (!startResponse.ok) {
      setMessage(startResult.message || "Unable to start tracking");
      return;
    }
    setStatus("ACTIVE");
    setMessage("Location sharing started. Keep this page open.");
    watcher.current = navigator.geolocation.watchPosition(
      async (position) => {
        await fetch(`/api/bookings/${bookingId}/location`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracyMeters: position.coords.accuracy,
            heading: position.coords.heading ?? undefined,
            speedMetersPerSecond: position.coords.speed ?? undefined,
          }),
        });
      },
      () => setMessage("Location permission was denied or GPS is unavailable."),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    );
  }

  async function stop() {
    if (watcher.current !== null) navigator.geolocation.clearWatch(watcher.current);
    watcher.current = null;
    await fetch(`/api/bookings/${bookingId}/location/stop`, { method: "POST" });
    setStatus("STOPPED");
    setMessage("Location sharing stopped.");
  }

  return (
    <>
      <div className="mt-6 flex items-center justify-between rounded-2xl border border-[var(--border)] p-4">
        <span className="text-sm font-black text-[var(--dark-navy)]">Status</span>
        <span className="rounded-full bg-[var(--lavender)] px-3 py-1 text-xs font-black text-[var(--primary)]">
          {status}
        </span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void start()}
          className="h-12 rounded-xl bg-[var(--primary)] text-sm font-black text-white"
        >
          Start sharing
        </button>
        <button
          type="button"
          onClick={() => void stop()}
          className="h-12 rounded-xl border border-[var(--border)] text-sm font-black text-[var(--dark-navy)]"
        >
          Stop sharing
        </button>
      </div>
      {message && (
        <p
          className="mt-4 rounded-xl bg-[var(--lavender)] px-4 py-3 text-sm font-bold text-[var(--primary)]"
          role="status"
        >
          {message}
        </p>
      )}
    </>
  );
}
