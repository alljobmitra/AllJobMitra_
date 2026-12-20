"use client";

import { BrandLogo } from "@/components/layout/BrandLogo";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-[60vh] place-items-center px-5 text-center">
      <div>
        <div className="mb-8 flex justify-center">
          <BrandLogo />
        </div>
        <h1 className="text-3xl font-bold text-[var(--dark-navy)]">Something went wrong</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">Please try again.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
