import type { Metadata } from "next";
import { ServiceCategoryContent } from "@/components/services/ServiceCategoryContent";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const title = category.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  let exists = true;
  if (process.env.DATABASE_URL) {
    const { prisma } = await import("@/lib/db/prisma");
    exists = Boolean(await prisma.serviceCategory.findFirst({ where: { slug: category, isActive: true }, select: { id: true } }));
  }
  return {
    title: `${title} Services | AllJobMitra`,
    description: `Browse ${title} services and professional profiles in supported service areas on AllJobMitra.`,
    alternates: { canonical: `/services/${category}` },
    robots: exists ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return <ServiceCategoryContent categorySlug={category} />;
}
