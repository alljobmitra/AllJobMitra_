"use client";

import { MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { TextInput } from "@/components/ui/FormControls";

export function LocationSearchControl() {
  const router = useRouter();
  const inputId = useId();
  const [location, setLocation] = useState("");

  function searchByLocation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = location.trim();
    router.push(value ? `/services?location=${encodeURIComponent(value)}` : "/services");
  }

  return (
    <form
      role="search"
      onSubmit={searchByLocation}
      className="w-full min-w-0 xl:w-[158px]"
    >
      <TextInput
        id={inputId}
        type="text"
        name="location"
        value={location}
        onChange={(event) => setLocation(event.target.value)}
        autoComplete="address-level2"
        aria-label="Search services by city or area"
        placeholder="City or area"
        leading={<MapPin className="h-4 w-4" aria-hidden="true" />}
        trailing={
          <button type="submit" className="field-control-action !h-8 !w-8" aria-label="Search by location">
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        }
        compact
      />
    </form>
  );
}
