import type { Metadata } from "next";
import { AuthenticationLayout } from "@/components/auth/AuthenticationLayout";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticationLayout>{children}</AuthenticationLayout>;
}
