import type { RoleName } from "@prisma/client";

const roleDashboardPaths: Partial<Record<RoleName, string>> = {
  CUSTOMER: "/customer/dashboard",
  WORKER: "/worker/dashboard",
  JOB_SEEKER: "/job-seeker/dashboard",
  EMPLOYER: "/employer/dashboard",
  RECRUITER: "/recruiter/dashboard",
  BUSINESS: "/business/dashboard",
};

export function getDashboardPathForRoles(roles: readonly RoleName[]): string {
  if (roles.length !== 1) return "/dashboard";
  return roleDashboardPaths[roles[0]] ?? "/dashboard";
}
