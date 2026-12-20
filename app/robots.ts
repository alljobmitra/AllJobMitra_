import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl().toString().replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/services", "/jobs", "/for-workers", "/for-employers", "/how-it-works", "/about", "/contact"],
      disallow: [
        "/admin",
        "/api",
        "/dashboard",
        "/customer",
        "/worker",
        "/employer",
        "/job-seeker",
        "/business",
        "/recruiter",
        "/account",
        "/messages",
        "/notifications",
        "/payments",
        "/wallet",
        "/earnings",
        "/invoices",
        "/subscriptions",
        "/interviews",
        "/track",
        "/profile",
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
        "/verify-email",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
