"use client";

import { useEffect, useMemo, useState } from "react";
import { TextInput } from "@/components/ui/FormControls";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function displayValue(value: unknown): string | null {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  return null;
}

function recordsFrom(data: unknown): Array<{ title: string; fields: Array<[string, string]> }> {
  const rows: Array<{ title: string; fields: Array<[string, string]> }> = [];
  const addRecord = (title: string, value: unknown) => {
    if (!isRecord(value)) return;
    const fields = Object.entries(value)
      .filter(([key]) => ["name", "title", "reference", "status", "category", "priority", "subject", "action", "entityType", "component", "detail", "severity", "createdAt", "submittedAt", "total", "active", "pending", "count", "email"].includes(key))
      .map(([key, fieldValue]) => [key, displayValue(fieldValue)] as const)
      .filter((entry): entry is readonly [string, string] => entry[1] !== null)
      .map(([key, fieldValue]) => [key, fieldValue] as [string, string]);
    rows.push({ title, fields });
  };

  if (Array.isArray(data)) {
    data.forEach((item, index) => addRecord(`Record ${index + 1}`, item));
  } else if (isRecord(data)) {
    const listValues = Object.entries(data).filter(([, value]) => Array.isArray(value));
    if (listValues.length) {
      for (const [label, value] of listValues) {
        (value as unknown[]).forEach((item, index) => addRecord(`${label.replaceAll("_", " ")} · ${index + 1}`, item));
      }
    } else {
      for (const [label, value] of Object.entries(data)) {
        if (isRecord(value)) addRecord(label.replaceAll("_", " "), value);
        else addRecord(label.replaceAll("_", " "), { total: displayValue(value) });
      }
    }
  }
  return rows;
}

export function AdminModulePanel({
  title,
  description,
  endpoint,
}: {
  title: string;
  description: string;
  endpoint: string;
}) {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch(endpoint)
      .then(async (response) => {
        const result: unknown = await response.json();
        if (!active) return;
        if (!response.ok) {
          const message = isRecord(result) && isRecord(result.error) && typeof result.error.message === "string"
            ? result.error.message
            : "The protected admin service could not load this view.";
          setError(message);
          return;
        }
        setData(isRecord(result) ? result.data : result);
      })
      .catch(() => {
        if (active) setError("The admin service could not be reached. Check the connection and try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint]);

  const records = useMemo(() => recordsFrom(data), [data]);
  const filtered = records.filter((record) =>
    `${record.title} ${record.fields.map((field) => field.join(" ")).join(" ")}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="min-w-0">
      <header className="rounded-2xl border border-[var(--lavender)] bg-white p-5 sm:p-7">
        <p className="text-xs font-black uppercase tracking-[0.13em] text-[var(--primary)]">Enterprise administration</p>
        <h1 className="mt-2 text-2xl font-black text-[var(--dark-navy)] sm:text-3xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--muted)]">{description}</p>
      </header>
      <section className="mt-5 rounded-2xl border border-[var(--border)] bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-black text-[var(--dark-navy)]">Live platform records</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">Data is returned by the existing permission-checked admin endpoint.</p>
          </div>
          <label className="text-sm">
            <span className="sr-only">Filter records</span>
            <TextInput
              type="search"
              aria-label="Filter records"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter loaded records"
              compact
              shellClassName="sm:w-64"
            />
          </label>
        </div>
        {loading ? <p className="mt-5 text-sm text-[var(--muted)]" role="status">Loading protected records…</p> : null}
        {error ? <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p> : null}
        {!loading && !error && filtered.length ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {filtered.map((record, index) => (
              <article key={`${record.title}-${index}`} className="rounded-xl border border-[var(--border)] bg-[#fcfbff] p-4">
                <h3 className="font-bold capitalize text-[var(--dark-navy)]">{record.title}</h3>
                {record.fields.length ? (
                  <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
                    {record.fields.map(([label, value]) => (
                      <div key={label} className="min-w-0">
                        <dt className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">{label.replaceAll("_", " ")}</dt>
                        <dd className="mt-0.5 break-words text-xs font-semibold text-[#41475c]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : <p className="mt-2 text-xs text-[var(--muted)]">Record loaded; no summary fields are available for this item.</p>}
              </article>
            ))}
          </div>
        ) : null}
        {!loading && !error && !filtered.length ? (
          <div className="mt-5 rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] p-6 text-center">
            <p className="font-bold text-[var(--dark-navy)]">{query ? "No records match this filter" : "No records returned"}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{query ? "Try a shorter search term." : "This endpoint returned no records for the current account and filter."}</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
