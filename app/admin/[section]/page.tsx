import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminModulePanel } from "@/components/admin/AdminModulePanel";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const modules: Record<string, { title: string; description: string; endpoint: string }> = {
  analytics: { title: "Platform analytics", description: "Review user, service, employment, finance, and operations metrics from the permission-controlled administrator overview.", endpoint: "/api/admin/overview" },
  verification: { title: "Verification review", description: "Review submitted verification records and the associated user and document summary returned by the verification service.", endpoint: "/api/admin/verification" },
  jobs: { title: "Job moderation", description: "Review items and cases returned by the platform moderation queue. Approval and rejection controls remain available through the protected moderation APIs.", endpoint: "/api/admin/moderation" },
  services: { title: "Service moderation", description: "Review service-related moderation cases and reported content through the protected moderation API.", endpoint: "/api/admin/moderation" },
  bookings: { title: "Booking operations", description: "Review booking operations and trend data returned by the authorized booking analytics endpoint.", endpoint: "/api/admin/analytics/bookings" },
  disputes: { title: "Disputes", description: "Review open and historical disputes, the involved participants, and evidence attached to each case.", endpoint: "/api/admin/disputes" },
  support: { title: "Support tickets", description: "Review platform support tickets and requester messages through the support permission boundary.", endpoint: "/api/admin/support" },
  moderation: { title: "Content moderation", description: "Review platform moderation cases and their recent recorded actions.", endpoint: "/api/admin/moderation" },
  fraud: { title: "Fraud alerts", description: "Review recorded fraud alerts using the protected fraud-review endpoint.", endpoint: "/api/admin/fraud/alerts" },
  subscriptions: { title: "Subscriptions", description: "Review subscription-related financial and operational summary data. Billing changes are not performed from this read-only overview.", endpoint: "/api/admin/finance/overview" },
  reports: { title: "Reports", description: "Review report requests and their recorded processing status.", endpoint: "/api/admin/reports" },
  "audit-logs": { title: "Audit logs", description: "Review administrator actions and audit records through the audit permission boundary.", endpoint: "/api/admin/audit-logs" },
  "system-health": { title: "System health", description: "Run the configured system health check and inspect its explicit status for database and external providers.", endpoint: "/api/admin/system/health" },
  settings: { title: "Platform settings", description: "Review platform setting records returned by the administrator settings endpoint.", endpoint: "/api/admin/settings" },
  locations: { title: "Geographic configuration", description: "Review configured countries and regional location records through the protected locations endpoint.", endpoint: "/api/admin/locations" },
  categories: { title: "Marketplace categories", description: "Review the service categories currently available for discovery. This view is read-only; it does not imply category editing controls that are not configured here.", endpoint: "/api/services/categories" },
  roles: { title: "Roles and permissions", description: "Review user records returned by the existing permission-controlled administrator API. Role assignment remains restricted to its dedicated administrator workflow.", endpoint: "/api/admin/users" },
};

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const sectionConfig = modules[section];
  if (!sectionConfig) notFound();
  return <AdminModulePanel {...sectionConfig} />;
}
