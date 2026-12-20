import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarCheck,
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ImageAsset } from "@/config/image-assets";

type IconItem = {
  title: string;
  description: string;
  icon?: LucideIcon;
};

export function PageHero({
  eyebrow,
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  image,
}: {
  eyebrow: string;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  image?: ImageAsset;
}) {
  return (
    <section className="border-b border-[#e7e7f0] bg-[#f7f6fc]">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-5 py-10 sm:py-14 lg:grid-cols-[1.2fr_.8fr] lg:items-center lg:px-8 lg:py-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#dedbff] bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--primary)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="mt-5 max-w-3xl text-[34px] leading-[1.1] font-bold tracking-[-0.035em] text-[var(--dark-navy)] sm:text-[44px] lg:text-[50px]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#62677b] sm:text-base">{description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={primaryHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              {primaryLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {secondaryHref && secondaryLabel ? (
              <Link
                href={secondaryHref}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#deddf0] bg-white px-5 text-sm font-bold text-[var(--dark-navy)] transition hover:border-[#c5c1f6] hover:bg-[#faf9ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
              >
                {secondaryLabel}
              </Link>
            ) : null}
          </div>
        </div>
        {image ? (
          <div className="relative h-[220px] overflow-hidden rounded-2xl border border-[#e4e3ef] bg-[#f0eff7] sm:h-[300px] lg:h-[350px]">
            <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1023px) 100vw, 40vw" className="object-cover object-center" />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {[
              { icon: Search, title: "Search with purpose", description: "Start with a service, skill, job title, or place." },
              { icon: MapPin, title: "Keep location in view", description: "Use the location details people and employers provide." },
              { icon: ShieldCheck, title: "Know what is verified", description: "Verification labels appear only after a completed review." },
            ].map(({ icon: Icon, title: cardTitle, description: cardDescription }) => (
              <div key={cardTitle} className="flex items-start gap-3 rounded-xl border border-[#e8e7ef] bg-white p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--lavender)] text-[var(--primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[var(--dark-navy)]">{cardTitle}</h2>
                  <p className="mt-1 text-sm leading-5 text-[var(--muted)]">{cardDescription}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow ? <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--primary)]">{eyebrow}</p> : null}
      <h2 className="mt-2 text-2xl leading-tight font-black tracking-[-0.025em] text-[var(--dark-navy)] sm:text-3xl">{title}</h2>
      {description ? <p className="mt-3 text-sm leading-7 text-[var(--muted)] sm:text-base">{description}</p> : null}
    </div>
  );
}

export function FeatureGrid({ items, columns = 3 }: { items: IconItem[]; columns?: 2 | 3 | 4 }) {
  const grid = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 xl:grid-cols-4",
  }[columns];
  const icons = [MapPin, BadgeCheck, CalendarCheck, BriefcaseBusiness, MessageCircle, Wallet, Users, ClipboardList];
  return (
    <div className={`mt-7 grid gap-4 ${grid}`}>
      {items.map((item, index) => {
        const Icon = item.icon ?? icons[index % icons.length];
        return (
          <article key={item.title} className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_5px_18px_rgba(24,28,63,.035)]">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--lavender)] text-[var(--primary)]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-extrabold text-[var(--dark-navy)]">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
          </article>
        );
      })}
    </div>
  );
}

export function StepList({ items }: { items: Array<{ title: string; description: string }> }) {
  return (
    <ol className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item, index) => (
        <li key={item.title} className="relative rounded-2xl border border-[var(--border)] bg-white p-5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--primary)] text-sm font-black text-white">{index + 1}</span>
          <h3 className="mt-4 font-extrabold text-[var(--dark-navy)]">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
        </li>
      ))}
    </ol>
  );
}

export function FAQSection({ items }: { items: Array<{ question: string; answer: string }> }) {
  return (
    <div className="mt-7 grid gap-3 md:grid-cols-2">
      {items.map((item) => (
        <details key={item.question} className="group rounded-xl border border-[var(--border)] bg-white px-5 py-4 open:border-[#d8d5ff]">
          <summary className="flex cursor-pointer list-none items-start gap-3 font-bold text-[var(--dark-navy)] marker:content-none focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
            <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            <span className="flex-1">{item.question}</span>
            <span className="text-xl leading-4 text-[var(--primary)] transition group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="ml-7 mt-3 text-sm leading-6 text-[var(--muted)]">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function ConversionBanner({
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-6 rounded-2xl bg-[linear-gradient(110deg,#25294b_0%,#343477_74%,#4338a9_100%)] p-6 text-white sm:p-9 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">{title}</h2>
          <p className="mt-3 text-sm leading-6 text-white/85 sm:text-base">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={primaryHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-bold text-[var(--primary)] transition hover:bg-[#f4f2ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            {primaryLabel}<ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {secondaryHref && secondaryLabel ? (
            <Link href={secondaryHref} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/40 px-4 text-sm font-bold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-sm leading-6 text-[#4f556b]">
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}
