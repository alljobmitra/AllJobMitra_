import { Suspense } from "react";
import { HeroSection } from "@/components/home/HeroSection";
import { MarketplaceSections } from "@/components/home/MarketplaceSections";
import { HomepageCategorySection, HomepageDiscoverySections, HomepageTrustSections } from "@/components/home/HomepageSections";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <Suspense fallback={null}>
        <MarketplaceSections />
      </Suspense>
      <HomepageCategorySection />
      <HomepageDiscoverySections />
      <HomepageTrustSections />
    </main>
  );
}
