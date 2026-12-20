"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

const authenticationRoutes = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
]);

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
        </>
      }
    >
      <PathAwareChrome>{children}</PathAwareChrome>
    </Suspense>
  );
}

function PathAwareChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname && authenticationRoutes.has(pathname)) {
    return <div className="flex-1">{children}</div>;
  }

  return (
    <>
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </>
  );
}
