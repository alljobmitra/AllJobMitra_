import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import type { RoleName } from "@prisma/client";

export const ADMIN_ROLE_NAMES: RoleName[] = [
  "SUPER_ADMIN", "ADMIN", "OPERATIONS_MANAGER", "VERIFICATION_OFFICER",
  "SUPPORT_AGENT", "FINANCE_MANAGER", "CONTENT_MODERATOR", "BUSINESS_MANAGER",
];

export async function requireAdminPermission(permission: string) {
  const session = await auth();
  if (!session?.user) throw Object.assign(new Error("Authentication required"), { status: 401 });
  const account = await prisma.user.findUnique({ where: { id: session.user.id }, select: { accountStatus: true } });
  if (!account || ["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(account.accountStatus)) throw Object.assign(new Error("Unauthorized"), { status: 401 });
  const roles = session.user.roles ?? [];
  const permissions = session.user.permissions ?? [];
  if (!roles.some((role) => ADMIN_ROLE_NAMES.includes(role))) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  if (!roles.includes("SUPER_ADMIN") && !permissions.includes(permission)) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return session;
}

export async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user) throw Object.assign(new Error("Authentication required"), { status: 401 });
  const account = await prisma.user.findUnique({ where: { id: session.user.id }, select: { accountStatus: true } });
  if (!account || ["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(account.accountStatus)) throw Object.assign(new Error("Unauthorized"), { status: 401 });
  if (!session.user.roles.includes("SUPER_ADMIN")) throw Object.assign(new Error("Forbidden"), { status: 403 });
  return session;
}

export async function recordAdminAudit(input: {
  actorId: string; action: string; targetType: string; targetId?: string;
  reason?: string; requestRef?: string; metadata?: unknown;
}) {
  await prisma.adminAuditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      reason: input.reason,
      requestRef: input.requestRef,
      metadata: input.metadata === undefined ? undefined : JSON.parse(JSON.stringify(input.metadata)),
    },
  });
}
