import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[60vh] place-items-center px-5 text-center">
      <div>
        <p className="text-sm font-bold text-[var(--primary)]">404</p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--dark-navy)]">Page not found</h1>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
