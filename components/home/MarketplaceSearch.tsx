"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, LoaderCircle, Search, Wrench } from "lucide-react";
import { LocationSelector } from "@/components/home/LocationSelector";

type SearchMode = "services" | "jobs";
type Suggestion = { id: string; label: string; detail: string };
type SearchResponse = {
  success?: boolean;
  message?: string;
  error?: { message?: string };
  data?: {
    professionals?: Array<{
      id: string;
      profession?: string | null;
      city?: string | null;
      serviceProfiles?: Array<{ service?: { name?: string } }>;
    }>;
    services?: Array<{ id: string; name: string; category?: { name?: string } | null }>;
    jobs?: Array<{ id: string; title: string; company?: { name?: string } | null }>;
  };
};

export function MarketplaceSearch() {
  const router = useRouter();
  const [mode, setMode] = useState<SearchMode>("services");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const requestId = useRef(0);
  const isJobs = mode === "jobs";
  const listId = "marketplace-search-suggestions";
  const showSuggestions = focused && query.trim().length >= 2;

  useEffect(() => {
    const term = query.trim();
    const currentRequest = ++requestId.current;
    if (term.length < 2) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSuggestions([]);
      setLoading(true);
      setError("");
      try {
        const cityParam = location.trim() ? `&city=${encodeURIComponent(location.trim())}` : "";
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(term)}&type=${isJobs ? "jobs" : "services"}${cityParam}`,
          { signal: controller.signal },
        );
        const result = (await response.json()) as SearchResponse;
        if (!response.ok) {
          throw new Error(
            response.status >= 500
              ? "Search suggestions are temporarily unavailable."
              : result.message || result.error?.message || "Unable to load suggestions.",
          );
        }
        if (!result.success) {
          throw new Error(result.message || result.error?.message || "Suggestions are temporarily unavailable.");
        }

        const rows = isJobs
          ? (result.data?.jobs ?? []).map((job) => ({
              id: job.id,
              label: job.title,
              detail: job.company?.name || "Published opportunity",
            }))
          : [
              ...(result.data?.professionals ?? []).map((professional) => ({
                id: professional.id,
                label: professional.serviceProfiles?.[0]?.service?.name || professional.profession || "Professional",
                detail: professional.city || "Verified professional",
              })),
              ...(!location.trim()
                ? (result.data?.services ?? []).map((service) => ({
                    id: service.id,
                    label: service.name,
                    detail: service.category?.name || "Local service",
                  }))
                : []),
            ];
        if (currentRequest === requestId.current) setSuggestions(rows);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        if (currentRequest === requestId.current) {
          setSuggestions([]);
          setError(requestError instanceof Error ? requestError.message : "Suggestions are temporarily unavailable.");
        }
      } finally {
        if (currentRequest === requestId.current) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isJobs, location, query]);

  function navigate(searchTerm = query) {
    const params = new URLSearchParams();
    const term = searchTerm.trim();
    if (term) params.set(isJobs ? "q" : "query", term);
    if (location.trim()) params.set("location", location.trim());
    router.push(`${isJobs ? "/jobs" : "/services"}${params.size ? `?${params.toString()}` : ""}`);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setActiveSuggestion((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveSuggestion((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === "Escape") {
      setFocused(false);
      setActiveSuggestion(-1);
    } else if (event.key === "Enter" && activeSuggestion >= 0 && suggestions[activeSuggestion]) {
      event.preventDefault();
      navigate(suggestions[activeSuggestion].label);
      setFocused(false);
    }
  }

  return (
    <div className="relative z-20 mt-5 w-full max-w-[560px]">
      <div
        className="mb-2 flex w-fit rounded-full border border-white/80 bg-white/80 p-1 shadow-sm backdrop-blur-sm"
        role="group"
        aria-label="Choose search category"
      >
        <button
          type="button"
          onClick={() => {
            setMode("services");
            setActiveSuggestion(-1);
            setSuggestions([]);
            setLoading(query.trim().length >= 2);
            setError("");
          }}
          aria-pressed={!isJobs}
          className={`flex min-h-9 items-center gap-2 rounded-full px-3.5 text-xs font-bold transition ${!isJobs ? "bg-[var(--primary)] text-white shadow-sm" : "text-[var(--dark-navy)] hover:bg-[var(--lavender)]"}`}
        >
          <Wrench className="h-4 w-4" aria-hidden="true" /> Local services
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("jobs");
            setActiveSuggestion(-1);
            setSuggestions([]);
            setLoading(query.trim().length >= 2);
            setError("");
          }}
          aria-pressed={isJobs}
          className={`flex min-h-9 items-center gap-2 rounded-full px-3.5 text-xs font-bold transition ${isJobs ? "bg-[var(--primary)] text-white shadow-sm" : "text-[var(--dark-navy)] hover:bg-[var(--lavender)]"}`}
        >
          <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" /> Jobs
        </button>
      </div>

      <form
        action={isJobs ? "/jobs" : "/services"}
        method="get"
        onSubmit={(event) => {
          event.preventDefault();
          navigate();
          setFocused(false);
        }}
        className="grid overflow-visible rounded-2xl border border-[#e4e2f5] bg-white shadow-[0_14px_38px_rgba(39,34,104,.14)] md:grid-cols-[minmax(0,1fr)_minmax(130px,.7fr)_auto]"
      >
        <label className="field-control-shell flex min-h-12 min-w-0 items-center gap-2 px-3 focus-within:text-[var(--primary)]">
          <Search className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
          <span className="sr-only">{isJobs ? "Job title, skill, or keyword" : "Service or professional"}</span>
          <input
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls={listId}
            aria-activedescendant={activeSuggestion >= 0 ? `${listId}-${activeSuggestion}` : undefined}
            name={isJobs ? "q" : "query"}
            value={query}
            onChange={(event) => {
              const nextQuery = event.target.value;
              setQuery(nextQuery);
              setActiveSuggestion(-1);
              setSuggestions([]);
              setLoading(nextQuery.trim().length >= 2);
              setError("");
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 120)}
            onKeyDown={handleKeyDown}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#8b8d9d]"
            placeholder={isJobs ? "Job title or skills" : "Service, skill, or trade"}
          />
        </label>

        <LocationSelector
          value={location}
          onChange={(value) => {
            setLocation(value);
            setActiveSuggestion(-1);
            setSuggestions([]);
            setLoading(query.trim().length >= 2);
            setError("");
          }}
        />

        <button
          type="submit"
          className="flex min-h-12 items-center justify-center gap-2 rounded-b-2xl bg-[var(--primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--primary-dark)] focus-visible:z-10 md:rounded-l-none md:rounded-r-2xl"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Search
        </button>
      </form>

      {showSuggestions && (
        <div className="absolute inset-x-0 top-[calc(100%-1px)] z-30 overflow-hidden rounded-b-2xl border border-t-0 border-[#e4e2f5] bg-white shadow-[0_16px_30px_rgba(39,34,104,.14)]">
          <ul
            id={listId}
            role="listbox"
            aria-label={isJobs ? "Job suggestions" : "Service suggestions"}
            className="max-h-64 overflow-y-auto p-2"
          >
            {loading ? (
              <li className="flex items-center gap-2 px-3 py-3 text-sm text-[var(--muted)]" role="status">
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Searching published listings…
              </li>
            ) : error ? (
              <li className="px-3 py-3 text-sm text-[var(--muted)]" role="status">
                {error} You can still search.
              </li>
            ) : suggestions.length ? (
              suggestions.map((suggestion, index) => (
                <li key={suggestion.id}>
                  <button
                    id={`${listId}-${index}`}
                    type="button"
                    role="option"
                    aria-selected={activeSuggestion === index}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      navigate(suggestion.label);
                      setFocused(false);
                    }}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-[var(--lavender)] ${activeSuggestion === index ? "bg-[var(--lavender)]" : ""}`}
                  >
                    {isJobs ? (
                      <BriefcaseBusiness className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    ) : (
                      <Wrench className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-[var(--dark-navy)]">
                        {suggestion.label}
                      </span>
                      <span className="block truncate text-xs text-[var(--muted)]">{suggestion.detail}</span>
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="px-3 py-3 text-sm text-[var(--muted)]" role="status">
                No matching suggestions. Press Enter to search all listings.
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
