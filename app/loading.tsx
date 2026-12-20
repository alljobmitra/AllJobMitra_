import { BrandLogo } from "@/components/layout/BrandLogo";

export default function Loading() {
  return (
    <main className="grid min-h-[60vh] place-items-center" aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        <BrandLogo />
        <span className="h-1 w-24 overflow-hidden rounded-full bg-[var(--lavender)]">
          <span className="block h-full w-1/2 animate-pulse rounded-full bg-[var(--primary)]" />
        </span>
      </div>
    </main>
  );
}
