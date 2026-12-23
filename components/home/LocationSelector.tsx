"use client";

import { MapPin } from "lucide-react";
import { TextInput } from "@/components/ui/FormControls";

export function LocationSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <TextInput
        type="text"
        aria-label="City or area"
        leading={<MapPin className="h-4 w-4" aria-hidden="true" />}
        name="location"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="address-level2"
        placeholder="City or area"
    />
  );
}
