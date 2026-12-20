import type { Metadata } from "next";
import { ServiceCategoryContent } from "@/components/services/ServiceCategoryContent";

export async function generateMetadata({ params }: { params: Promise<{ category: string; service: string }> }): Promise<Metadata> {
  const { category, service } = await params;
  const serviceName = service.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const categoryName = category.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  let exists = true;
  if (process.env.DATABASE_URL) {
    const { prisma } = await import("@/lib/db/prisma");
    exists = Boolean(await prisma.service.findFirst({
      where: { slug: service, isActive: true, category: { is: { slug: category, isActive: true } } },
      select: { id: true },
    }));
  }
  return {
    title: `${serviceName} Services | AllJobMitra`,
    description: `Find professionals offering ${serviceName} in the ${categoryName} category and review available profile details.`,
    alternates: { canonical: `/services/${category}/${service}` },
    robots: exists ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ category: string; service: string }> }) {
  const { category, service } = await params;
  return <ServiceCategoryContent categorySlug={category} serviceSlug={service} />;
}
