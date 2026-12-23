"use client";

import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LocationSearchControl } from "@/components/layout/LocationSearchControl";
import { imageAssets } from "@/config/image-assets";

const primaryLinks = [
  ["Home", "/"],
  ["Services", "/services"],
  ["Jobs", "/jobs"],
  ["Post Requirement", "/customer/requirements"],
  ["How it works", "/how-it-works"],
  ["For professionals", "/for-workers"],
  ["For employers", "/for-employers"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

const mobileLinks = [...primaryLinks] as const;

function NavigationLinks({
  links,
  pathname,
  onNavigate,
  variant,
}: {
  links: ReadonlyArray<readonly [string, string]>;
  pathname: string;
  onNavigate?: () => void;
  variant: "desktop" | "mobile";
}) {
  return links.map(([label, href]) => {
    const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`rounded-lg font-semibold transition hover:bg-[var(--lavender)] hover:text-[var(--primary)] ${variant === "mobile" ? "px-3 py-3 text-sm" : "px-2.5 py-2.5 text-[13px]"} ${active ? "bg-[var(--lavender)] text-[var(--primary)]" : "text-[var(--dark-navy)]"}`}
      >
        {label}
      </Link>
    );
  });
}

function ActiveNavigationLinks({
  links,
  onNavigate,
  variant,
}: {
  links: ReadonlyArray<readonly [string, string]>;
  onNavigate?: () => void;
  variant: "desktop" | "mobile";
}) {
  const pathname = usePathname();
  return <NavigationLinks links={links} pathname={pathname} onNavigate={onNavigate} variant={variant} />;
}

function DesktopNavigation() {
  const pathname = usePathname();
  const linkClass = (href: string) =>
    `rounded-lg px-2 py-2.5 text-[12px] font-semibold whitespace-nowrap transition hover:bg-[var(--lavender)] hover:text-[var(--primary)] ${
      pathname === href || pathname.startsWith(`${href}/`)
        ? "bg-[var(--lavender)] text-[var(--primary)]"
        : "text-[var(--dark-navy)]"
    }`;

  return (
    <div className="flex items-center justify-center gap-0.5">
      <Link href="/" className={linkClass("/")}>
        Home
      </Link>
      <details className="group relative">
        <summary
          className={`${linkClass("/services")} flex list-none items-center gap-1 [&::-webkit-details-marker]:hidden`}
        >
          Services <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="absolute top-full left-0 z-50 mt-2 w-60 rounded-xl border border-[var(--border)] bg-white p-2 shadow-[0_14px_36px_rgba(24,28,63,.12)]">
          <Link
            href="/services"
            className="block rounded-lg px-3 py-2 text-sm font-bold text-[var(--primary)] hover:bg-[var(--lavender)]"
          >
            All services
          </Link>
          {imageAssets.serviceCategories.slice(0, 6).map((category) => (
            <Link
              key={category.id}
              href={`/services?category=${category.slug}`}
              className="block rounded-lg px-3 py-2 text-sm text-[var(--dark-navy)] hover:bg-[var(--lavender)]"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </details>
      <details className="group relative">
        <summary
          className={`${linkClass("/jobs")} flex list-none items-center gap-1 [&::-webkit-details-marker]:hidden`}
        >
          Jobs <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="absolute top-full left-0 z-50 mt-2 w-52 rounded-xl border border-[var(--border)] bg-white p-2 shadow-[0_14px_36px_rgba(24,28,63,.12)]">
          <Link
            href="/jobs"
            className="block rounded-lg px-3 py-2 text-sm font-bold text-[var(--primary)] hover:bg-[var(--lavender)]"
          >
            All jobs
          </Link>
          <Link
            href="/jobs?employmentType=FULL_TIME"
            className="block rounded-lg px-3 py-2 text-sm text-[var(--dark-navy)] hover:bg-[var(--lavender)]"
          >
            Full-time jobs
          </Link>
          <Link
            href="/jobs?employmentType=PART_TIME"
            className="block rounded-lg px-3 py-2 text-sm text-[var(--dark-navy)] hover:bg-[var(--lavender)]"
          >
            Part-time jobs
          </Link>
          <Link
            href="/jobs?workplaceType=REMOTE"
            className="block rounded-lg px-3 py-2 text-sm text-[var(--dark-navy)] hover:bg-[var(--lavender)]"
          >
            Remote jobs
          </Link>
          <Link
            href="/jobs?workplaceType=HYBRID"
            className="block rounded-lg px-3 py-2 text-sm text-[var(--dark-navy)] hover:bg-[var(--lavender)]"
          >
            Hybrid jobs
          </Link>
        </div>
      </details>
      <Link href="/customer/requirements" className={linkClass("/customer/requirements")}>
        Post Requirement
      </Link>
      <Link href="/about" className={linkClass("/about")}>
        About
      </Link>
      <Link href="/contact" className={linkClass("/contact")}>
        Contact
      </Link>
      <details className="group relative">
        <summary className={`${linkClass("/how-it-works")} flex list-none items-center gap-1 [&::-webkit-details-marker]:hidden`}>
          More <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="absolute top-full right-0 z-50 mt-2 w-56 rounded-xl border border-[var(--border)] bg-white p-2 shadow-[0_14px_36px_rgba(24,28,63,.12)]">
          {primaryLinks.slice(4, 7).map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="block rounded-lg px-3 py-2 text-sm text-[var(--dark-navy)] hover:bg-[var(--lavender)]"
            >
              {label}
            </Link>
          ))}
        </div>
      </details>
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const mobileNavigation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) mobileNavigation.current?.querySelector<HTMLAnchorElement>("a")?.focus();
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-white">
      <nav className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-2 px-4 sm:min-h-[68px] sm:px-6 xl:gap-3 xl:px-8" aria-label="Primary navigation">
        <BrandLogo />

        <div className="hidden min-w-0 flex-1 items-center justify-center xl:flex">
          <Suspense fallback={<div className="h-10" aria-hidden="true" />}>
            <DesktopNavigation />
          </Suspense>
        </div>

        <div className="hidden shrink-0 xl:block">
          <LocationSearchControl />
        </div>

        <div className="ml-auto hidden shrink-0 items-center gap-2 xl:flex">
          <Link
            href="/login"
            className="button-outline h-10 px-3 text-sm"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="button-primary h-10 px-3 text-sm"
          >
            Sign Up
          </Link>
        </div>

        <button
          ref={menuButton}
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-white text-[var(--dark-navy)] xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-primary-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div
          id="mobile-primary-navigation"
          ref={mobileNavigation}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              menuButton.current?.focus();
            }
          }}
          className="border-t border-[var(--border)] bg-white px-4 py-4 sm:px-6 xl:hidden"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col">
            <div className="mb-3">
              <LocationSearchControl />
            </div>
            <Suspense
              fallback={
                <NavigationLinks links={mobileLinks} pathname="" onNavigate={() => setOpen(false)} variant="mobile" />
              }
            >
              <ActiveNavigationLinks links={mobileLinks} onNavigate={() => setOpen(false)} variant="mobile" />
            </Suspense>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                className="button-outline min-h-11 px-4 py-2 text-center text-sm"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="button-primary min-h-11 px-4 py-2 text-center text-sm"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
