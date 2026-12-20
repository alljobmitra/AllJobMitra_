export const ADMIN_PERMISSIONS = [
  "users.read", "users.suspend", "users.manage", "workers.verify", "employers.verify",
  "bookings.read", "bookings.manage", "jobs.moderate", "services.moderate",
  "payments.read", "refunds.approve", "withdrawals.approve", "finance.read",
  "subscriptions.manage", "reports.export", "settings.manage", "roles.manage",
  "audit.read", "disputes.manage", "support.manage", "fraud.review",
  "moderation.manage", "locations.manage", "verification.manage",
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export const DEFAULT_ROLE_PERMISSIONS: Record<string, AdminPermission[]> = {
  SUPER_ADMIN: [...ADMIN_PERMISSIONS],
  ADMIN: ["users.read", "users.suspend", "users.manage", "workers.verify", "employers.verify", "bookings.read", "jobs.moderate", "services.moderate", "disputes.manage", "support.manage", "moderation.manage", "fraud.review", "verification.manage", "audit.read"],
  OPERATIONS_MANAGER: ["users.read", "bookings.read", "bookings.manage", "jobs.moderate", "disputes.manage", "support.manage", "moderation.manage", "fraud.review"],
  VERIFICATION_OFFICER: ["users.read", "workers.verify", "employers.verify", "verification.manage"],
  SUPPORT_AGENT: ["users.read", "bookings.read", "support.manage", "disputes.manage"],
  FINANCE_MANAGER: ["payments.read", "refunds.approve", "withdrawals.approve", "finance.read", "reports.export"],
  CONTENT_MODERATOR: ["users.read", "jobs.moderate", "services.moderate", "moderation.manage"],
  BUSINESS_MANAGER: ["users.read", "employers.verify", "jobs.moderate", "reports.export"],
};
