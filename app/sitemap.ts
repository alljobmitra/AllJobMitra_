import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl().toString().replace(/\/$/, "");
  const publicRoutes = [
    "",
    "/services",
    "/jobs",
    "/for-workers",
    "/for-employers",
    "/how-it-works",
    "/about",
    "/contact",
    "/legal/terms",
    "/legal/privacy",
    "/legal/cookies",
    "/legal/refunds",
    "/legal/disputes",
    "/legal/acceptable-use",
  ];
  const entries: MetadataRoute.Sitemap = publicRoutes.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  if (process.env.DATABASE_URL) {
    const { prisma } = await import("@/lib/db/prisma");
    const now = new Date();
    const [jobs, professionals] = await Promise.all([
      prisma.job.findMany({
        where: { status: "PUBLISHED", OR: [{ applicationDeadline: null }, { applicationDeadline: { gt: now } }] },
        select: { slug: true, updatedAt: true, publishedAt: true },
        take: 5000,
      }),
      prisma.workerProfile.findMany({
        where: { serviceProfiles: { some: { isActive: true } } },
        select: { id: true },
        take: 5000,
      }),
    ]);
    entries.push(...jobs.map((job) => ({
      url: `${baseUrl}/jobs/${encodeURIComponent(job.slug)}`,
      lastModified: job.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })));
    entries.push(...professionals.map((profile) => ({
      url: `${baseUrl}/professionals/${encodeURIComponent(profile.id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })));
  }

  return entries;
}
