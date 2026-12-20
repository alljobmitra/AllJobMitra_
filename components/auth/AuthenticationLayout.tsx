"use client";

import Image from "next/image";
import { ArrowRight, BriefcaseBusiness, MapPin, Wrench } from "lucide-react";
import { imageAssets } from "@/config/image-assets";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function AuthenticationLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh items-center bg-[linear-gradient(135deg,#f7f6ff_0%,#efedff_58%,#f8f8fc_100%)] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[28px] border border-white/90 bg-white shadow-[0_24px_70px_rgba(38,34,101,.12)] lg:grid-cols-[.88fr_1.12fr]">
        <aside className="relative hidden min-h-[620px] overflow-hidden bg-[linear-gradient(155deg,#f1efff_0%,#e6eaff_100%)] p-9 lg:flex lg:flex-col lg:justify-between xl:p-11">
          <div className="relative z-10">
            <BrandLogo size="large" />
            <p className="mt-12 max-w-[430px] text-4xl leading-[1.12] font-extrabold tracking-[-0.04em] text-[var(--dark-navy)]">
              One platform for your next opportunity.
            </p>
            <p className="mt-4 max-w-[390px] text-base leading-7 text-[#555b70]">
              Connect with trusted local professionals, employers, and work opportunities through one marketplace.
            </p>
          </div>

          <div className="relative mt-8 min-h-[220px] overflow-hidden rounded-2xl border border-white/80 bg-white/50 shadow-sm">
            <Image
              src={imageAssets.marketplaceHero.src}
              alt={imageAssets.marketplaceHero.alt}
              fill
              sizes="(max-width: 1279px) 40vw, 430px"
              className="object-cover object-[78%_center]"
            />
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap gap-3 text-xs font-semibold text-[#414760]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2">
              <Wrench className="h-3.5 w-3.5 text-[var(--primary)]" /> Local services
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2">
              <BriefcaseBusiness className="h-3.5 w-3.5 text-[var(--primary)]" /> Job discovery
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2">
              <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" /> Nearby opportunities
            </span>
          </div>
          <ArrowRight className="absolute right-8 bottom-8 h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
        </aside>

        <section className="min-w-0 px-3 py-5 sm:px-7 sm:py-8 lg:flex lg:items-center lg:justify-center lg:p-8 xl:p-10">
          <div className="w-full">
            <div className="mb-5 flex justify-center lg:hidden">
              <BrandLogo size="default" />
            </div>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
