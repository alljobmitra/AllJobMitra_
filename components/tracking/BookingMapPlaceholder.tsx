"use client";

import { MapPin, Navigation } from "lucide-react";

export function BookingMapPlaceholder({
  status,
  latitude,
  longitude,
  lastUpdatedAt,
}: {
  status: string;
  latitude?: number | null;
  longitude?: number | null;
  lastUpdatedAt?: string | null;
}) {
  const mapAvailable = Boolean(process.env.NEXT_PUBLIC_MAP_PROVIDER && process.env.NEXT_PUBLIC_MAP_PUBLIC_TOKEN);
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white">
      <div className="relative h-[280px] bg-[linear-gradient(135deg,#EEF1FF,#F8F8FF)]">
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <Navigation className="mx-auto h-8 w-8 text-[var(--primary)]" />
            <p className="mt-3 text-sm font-black text-[var(--dark-navy)]">
              {mapAvailable ? "Map provider configured" : "Interactive map not configured"}
            </p>
            <p className="mt-1 max-w-xs text-xs text-[var(--muted)]">
              {status === "ACTIVE" && latitude != null && longitude != null
                ? `Latest authorized location: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
                : status === "STALE"
                  ? "Location sharing is stale."
                  : "Professional location is unavailable."}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3">
        <span className="flex items-center gap-2 text-xs font-black text-[var(--dark-navy)]">
          <MapPin className="h-4 w-4 text-[var(--primary)]" />
          {status}
        </span>
        <span className="text-xs text-[var(--muted)]">
          {lastUpdatedAt ? `Updated ${new Date(lastUpdatedAt).toLocaleTimeString("en-IN")}` : "No recent update"}
        </span>
      </div>
    </div>
  );
}
