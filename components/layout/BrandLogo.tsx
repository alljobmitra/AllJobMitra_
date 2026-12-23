"use client";

import Image from "next/image";
import Link from "next/link";
import { imageAssets } from "@/config/image-assets";

export function BrandLogo({ size = "default" }: { size?: "compact" | "default" | "large" }) {
  const dimensions = {
    compact: { frame: "h-8 w-12", image: 48, text: "text-base" },
    default: { frame: "h-10 w-14", image: 56, text: "text-lg sm:text-xl" },
    large: { frame: "h-12 w-[72px]", image: 72, text: "text-xl sm:text-2xl" },
  }[size];

  return (
    <Link href="/" aria-label="AllJobMitra home" className="inline-flex min-w-0 items-center gap-2">
      <span className={`${dimensions.frame} grid shrink-0 place-items-center`}>
        <Image
          src={imageAssets.brandLogo.src}
          alt=""
          width={imageAssets.brandLogo.width}
          height={imageAssets.brandLogo.height}
          sizes={`${dimensions.image}px`}
          className="h-full w-full object-contain"
        />
      </span>
      <span className={`${dimensions.text} truncate font-extrabold tracking-[-0.03em] text-[var(--dark-navy)]`}>
        AllJobMitra
      </span>
    </Link>
  );
}
