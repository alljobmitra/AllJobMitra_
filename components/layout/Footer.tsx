import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function Footer() {
  const socials = [
    { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL },
    { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL },
    { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="border-t border-[var(--border)] bg-white">
      <div className="mx-auto grid max-w-[1280px] gap-9 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] lg:px-8">
        <div className="sm:col-span-2 lg:col-span-1">
          <BrandLogo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--muted)]">
            A connected marketplace for local service discovery, skilled professionals, job seekers, and businesses.
          </p>
          <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
            Explore public listings, then sign in to manage bookings, applications, or recruitment activity.
          </p>
          {socials.length ? (
            <nav aria-label="Social media" className="mt-4 flex flex-wrap gap-3">
              {socials.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[var(--primary)] hover:underline"
                >
                  {label}
                </a>
              ))}
            </nav>
          ) : null}
        </div>
        <div>
          <h2 className="text-sm font-bold text-[var(--dark-navy)]">Explore</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-[var(--muted)]">
            <Link href="/services">Local services</Link>
            <Link href="/services?category=electrician">Electricians</Link>
            <Link href="/services?category=plumber">Plumbers</Link>
            <Link href="/jobs">Job opportunities</Link>
            <Link href="/jobs?category=it-technology">IT and technology jobs</Link>
            <Link href="/jobs?category=delivery-logistics">Delivery and logistics jobs</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/services">Professional directory</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold text-[var(--dark-navy)]">For the community</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-[var(--muted)]">
            <Link href="/for-workers">For professionals</Link>
            <Link href="/for-employers">For employers</Link>
            <Link href="/register">Create an account</Link>
            <Link href="/login">Sign in</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold text-[var(--dark-navy)]">Company</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-[var(--muted)]">
            <Link href="/about">About AllJobMitra</Link>
            <Link href="/contact">Contact and support</Link>
            <Link href="/legal/terms">Terms and conditions</Link>
            <Link href="/legal/privacy">Privacy policy</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold text-[var(--dark-navy)]">Support</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-[var(--muted)]">
            <Link href="/contact">Bookings and services</Link>
            <Link href="/contact">Jobs and applications</Link>
            <Link href="/contact">Payments and refunds</Link>
            <Link href="/legal/disputes">Dispute resolution</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-[1280px] px-5 py-5 text-xs text-[var(--muted)] lg:px-8">
          © 2026 AllJobMitra. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
