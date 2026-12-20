import { auth } from "./auth";
import type { RoleName } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHORIZED");
  const account = await prisma.user.findUnique({ where: { id: session.user.id }, select: { accountStatus: true } });
  if (!account || ["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(account.accountStatus)) throw new Error("UNAUTHORIZED");
  return session;
}

export function hasRole(roles: RoleName[] | undefined, role: RoleName) {
  return Boolean(roles?.includes(role));
}

export async function requireRole(role: RoleName) {
  const session = await requireAuth();
  if (!hasRole(session.user.roles, role)) throw new Error("FORBIDDEN");
  return session;
}

export async function requirePermission(permission: string) {
  const session = await requireAuth();
  if (
    !session.user.permissions?.includes(permission) &&
    !session.user.roles?.includes("SUPER_ADMIN")
  )
    throw new Error("FORBIDDEN");
  return session;
}

export async function requireSuperAdmin() {
  const session = await requireAuth();
  if (!hasRole(session.user.roles, "SUPER_ADMIN")) throw new Error("FORBIDDEN");
  return session;
}

export async function requireAdministrativeAccess() {
  const session = await requireAuth();
  const adminRoles: RoleName[] = [
    "SUPER_ADMIN",
    "ADMIN",
    "OPERATIONS_MANAGER",
    "VERIFICATION_OFFICER",
    "SUPPORT_AGENT",
    "FINANCE_MANAGER",
    "CONTENT_MODERATOR",
    "BUSINESS_MANAGER",
  ];
  if (!session.user.roles?.some((role) => adminRoles.includes(role))) throw new Error("FORBIDDEN");
  return session;
}
