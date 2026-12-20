import Image from "next/image";
import { BadgeCheck, Clock3, Star } from "lucide-react";
import { imageAssets } from "@/config/image-assets";
import { MarketplaceSearch } from "@/components/home/MarketplaceSearch";

const trustIndicators = [
  { icon: BadgeCheck, label: "Trusted & verified", detail: "professionals" },
  { icon: Clock3, label: "Quick booking", detail: "& job applications" },
  { icon: Star, label: "Rated by", detail: "real users" },
];

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#fbfaff_0%,#f0efff_55%,#e7ebff_100%)] xl:min-h-[540px]">
      <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
        <Image
          src={imageAssets.marketplaceHero.src}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-contain object-right-bottom"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,249,255,.30)_0%,rgba(250,249,255,.08)_38%,transparent_62%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10 xl:min-h-[540px] xl:py-10">
        <div className="max-w-[560px]">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#e1ddfa] bg-white/75 px-3.5 py-2 text-xs font-bold tracking-wide text-[var(--primary)] shadow-sm backdrop-blur-sm sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" aria-hidden="true" />
            One Platform. Every Skill. Every Opportunity.
          </p>
          <h1 className="mt-4 max-w-[560px] text-[34px] leading-[1.08] font-extrabold tracking-[-0.045em] text-[var(--dark-navy)] sm:text-[44px] lg:text-[48px]">
            Find Local Services or Your <span className="text-[var(--primary)]">Next Job</span>
          </h1>
          <p className="mt-3 max-w-[500px] text-sm leading-6 text-[#4f566b] sm:text-base sm:leading-7">
            Book trusted professionals near you or discover exciting job opportunities in your area.
          </p>
        </div>

        <div className="relative mx-auto mt-4 w-full max-w-[860px] xl:mx-0 xl:mt-5 xl:max-w-[560px]">
          <div className="overflow-hidden rounded-xl border border-white/80 bg-white/55 shadow-sm sm:rounded-2xl xl:hidden">
            <Image
              src={imageAssets.marketplaceHero.src}
              alt={imageAssets.marketplaceHero.alt}
              width={imageAssets.marketplaceHero.width}
              height={imageAssets.marketplaceHero.height}
              sizes="(max-width: 639px) 100vw, 860px"
              className="block h-auto w-full object-contain"
            />
          </div>
          <MarketplaceSearch />
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 sm:gap-x-6">
            {trustIndicators.map(({ icon: Icon, label, detail }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-[11px] font-semibold leading-4 text-[#384058] sm:text-xs"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e7e4f7] bg-white/85 text-[var(--primary)] shadow-sm">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  {label}
                  <br />
                  {detail}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
