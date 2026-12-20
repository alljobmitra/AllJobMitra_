"use client";

import Image from "next/image";
import Link from "next/link";
import { imageAssets } from "@/config/image-assets";

export function BrandLogo({ size = "default" }: { size?: "compact" | "default" | "large" }) {
  const dimensions = {
    compact: { frame: "h-9 w-9", image: 34, text: "text-lg" },
    default: { frame: "h-10 w-10", image: 38, text: "text-xl" },
    large: { frame: "h-14 w-14", image: 52, text: "text-2xl" },
  }[size];

  return (
    <Link href="/" aria-label="AllJobMitra home" className="inline-flex min-w-0 items-center gap-2.5">
      <span className={`${dimensions.frame} grid shrink-0 place-items-center overflow-hidden rounded-xl bg-[#e5e4eb]`}>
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
