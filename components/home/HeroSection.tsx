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
    <section className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#fbfaff_0%,#f0efff_55%,#e7ebff_100%)] lg:min-h-[500px] xl:min-h-[520px] 2xl:min-h-[600px]">
      <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
        <Image
          src={imageAssets.marketplaceHero.src}
          alt=""
          fill
          fetchPriority="high"
          sizes="(min-width: 1024px) 100vw, 1px"
          className="object-cover object-[66%_center] 2xl:object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,249,255,.68)_0%,rgba(250,249,255,.42)_38%,rgba(250,249,255,.08)_68%,transparent_82%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10 xl:px-10 xl:py-12">
        <div className="max-w-[560px]">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#e1ddfa] bg-white/90 px-3.5 py-2 text-xs font-bold tracking-wide text-[var(--primary)] shadow-sm sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" aria-hidden="true" />
            One Platform. Every Skill. Every Opportunity.
          </p>
          <h1 className="mt-4 max-w-[560px] text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-bold tracking-[-0.035em] text-[var(--dark-navy)]">
            Find Local Services or Your <span className="text-[var(--primary)]">Next Job</span>
          </h1>
          <p className="mt-3 max-w-[500px] text-sm leading-6 text-[#4f566b] sm:text-base sm:leading-7">
            Book trusted professionals near you or discover exciting job opportunities in your area.
          </p>
        </div>

        <div className="relative mx-auto mt-4 w-full max-w-[860px] lg:mx-0 lg:mt-5 lg:max-w-[560px]">
          <div className="relative -mx-4 mt-5 h-[160px] overflow-hidden bg-white/25 sm:mx-0 sm:h-[210px] sm:rounded-xl md:h-[240px] lg:hidden">
            <Image
              src={imageAssets.marketplaceHero.src}
              alt={imageAssets.marketplaceHero.alt}
              width={imageAssets.marketplaceHero.width}
              height={imageAssets.marketplaceHero.height}
              sizes="(max-width: 639px) 100vw, 860px"
              className="block h-full w-full object-cover object-[90%_center]"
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
