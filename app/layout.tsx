import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { PwaRegistration } from "@/components/PwaRegistration";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { Arimo } from "next/font/google";

import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, getSiteUrl } from "@/lib/seo";

const siteUrl = getSiteUrl().toString().replace(/\/$/, "");
const arimo = Arimo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-arimo",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "AllJobMitra | Find Local Services & Discover Jobs", template: "%s | AllJobMitra" },
  description:
    "Find trusted local professionals, book services, discover nearby job opportunities, and connect with employers through AllJobMitra.",
  alternates: { canonical: "/" },
  icons: {
    icon: "/assest/logo.png",
    shortcut: "/assest/logo.png",
    apple: "/assest/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    title: "AllJobMitra | Find Local Services & Discover Jobs",
    description: "Find local professionals, book services, discover jobs, and connect with employers.",
    siteName: "AllJobMitra",
  },
  twitter: {
    card: "summary_large_image",
    title: "AllJobMitra | Find Local Services & Discover Jobs",
    description: "One platform for local services and career opportunities.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#4338D8" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${arimo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${siteUrl}/#organization`,
              name: "AllJobMitra",
              url: siteUrl,
              logo: absoluteUrl("/assest/logo.png"),
            },
            {
              "@type": "WebSite",
              "@id": `${siteUrl}/#website`,
              url: siteUrl,
              name: "AllJobMitra",
              publisher: { "@id": `${siteUrl}/#organization` },
              inLanguage: "en-IN",
            },
          ],
        }} />
        <PwaRegistration />
        <SiteChrome>
          <Suspense
            fallback={
              <div className="mx-auto w-full max-w-[1280px] px-5 py-10 text-sm text-[var(--muted)]" role="status">
                Loading page…
              </div>
            }
          >
            {children}
          </Suspense>
        </SiteChrome>
      </body>
    </html>
  );
}
