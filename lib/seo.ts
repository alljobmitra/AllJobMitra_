export const SITE_NAME = "AllJobMitra";
export const PRODUCTION_URL = "https://alljobmitra.in";

export function getSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  return new URL(configured || PRODUCTION_URL);
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  return new URL(path, base).toString();
}

export function cleanTitle(value: string, max = 60): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > max ? `${normalized.slice(0, max - 1).trim()}…` : normalized;
}

export function cleanDescription(value: string, max = 160): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (!normalized) return "Discover services and employment opportunities with AllJobMitra.";
  return normalized.length > max ? `${normalized.slice(0, max - 1).trim()}…` : normalized;
}

export function jsonLd<T extends Record<string, unknown>>(data: T): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
