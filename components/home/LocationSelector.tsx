"use client";

import { MapPin } from "lucide-react";

export function LocationSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="field-control-shell flex min-h-12 min-w-0 items-center gap-2 border-t border-[var(--border)] px-3 focus-within:border-[var(--primary)] md:border-t-0 md:border-l">
      <MapPin className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
      <span className="sr-only">City or area</span>
      <input
        name="location"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="address-level2"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#8b8d9d]"
        placeholder="City or area"
      />
    </label>
  );
}
