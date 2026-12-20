import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET(request: Request) {
  try {
    await requireAdminPermission("users.read");
    const { searchParams } = new URL(request.url);
    const preset = searchParams.get("range") ?? "30d";
    const now = new Date();
    const days = preset === "today" ? 1 : preset === "7d" ? 7 : preset === "90d" ? 90 : 30;
    const start = preset === "today"
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
      : new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const end = searchParams.get("to") ? new Date(searchParams.get("to")!) : now;
    const from = searchParams.get("from") ? new Date(searchParams.get("from")!) : start;

    const [
      totalUsers, activeUsers, newUsers, suspendedUsers, pendingVerifications,
      workerProfiles, activeWorkers, totalBookings, completedBookings, cancelledBookings, disputedBookings,
      totalJobs, activeJobs, expiredJobs, applications, shortlisted, selected,
      payments, refunds, withdrawals, activeSubscriptions,
      tickets, openDisputes, moderation, fraud
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { accountStatus: "ACTIVE", lastLoginAt: { gte: from } } }),
      prisma.user.count({ where: { createdAt: { gte: from, lte: end } } }),
      prisma.user.count({ where: { accountStatus: { in: ["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED"] } } }),
      prisma.workerProfile.count({ where: { verificationStatus: { in: ["PENDING", "PENDING_REVIEW", "UNDER_REVIEW"] } } }),
      prisma.workerProfile.count(),
      prisma.workerProfile.count({ where: { availabilityStatus: "AVAILABLE" } }),
      prisma.booking.count({ where: { createdAt: { gte: from, lte: end } } }),
      prisma.booking.count({ where: { status: "COMPLETED", createdAt: { gte: from, lte: end } } }),
      prisma.booking.count({ where: { status: "CANCELLED", createdAt: { gte: from, lte: end } } }),
      prisma.booking.count({ where: { status: "DISPUTED", createdAt: { gte: from, lte: end } } }),
      prisma.job.count({ where: { createdAt: { gte: from, lte: end } } }),
      prisma.job.count({ where: { status: "PUBLISHED", createdAt: { gte: from, lte: end } } }),
      prisma.job.count({ where: { status: "EXPIRED", createdAt: { gte: from, lte: end } } }),
      prisma.jobApplication.count({ where: { appliedAt: { gte: from, lte: end } } }),
      prisma.jobApplication.count({ where: { status: "SHORTLISTED", appliedAt: { gte: from, lte: end } } }),
      prisma.jobApplication.count({ where: { status: "SELECTED", appliedAt: { gte: from, lte: end } } }),
      prisma.payment.aggregate({ _sum: { amount: true }, where: { status: { in: ["AUTHORIZED", "CAPTURED"] }, createdAt: { gte: from, lte: end } } }),
      prisma.refund.aggregate({ _sum: { amount: true }, where: { createdAt: { gte: from, lte: end } } }),
      prisma.withdrawalRequest.aggregate({ _sum: { amount: true }, where: { status: { in: ["REQUESTED", "UNDER_REVIEW", "APPROVED", "PROCESSING"] }, requestedAt: { gte: from, lte: end } } }),
      prisma.subscription.count({ where: { status: "ACTIVE" } }),
      prisma.supportTicket.count({ where: { status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS"] } } }),
      prisma.dispute.count({ where: { status: { in: ["OPEN", "UNDER_REVIEW", "WAITING_FOR_RESPONSE", "ESCALATED"] } } }),
      prisma.moderationCase.count({ where: { status: { in: ["PENDING", "FLAGGED"] } } }),
      prisma.fraudAlert.count({ where: { status: { in: ["OPEN", "INVESTIGATING", "ESCALATED"] } } }),
    ]);

    return NextResponse.json({ success: true, data: {
      range: { from: from.toISOString(), to: end.toISOString() },
      users: { total: totalUsers, active: activeUsers, newRegistrations: newUsers, suspended: suspendedUsers, workers: workerProfiles },
      services: { professionals: workerProfiles, activeProfessionals: activeWorkers, pendingVerification: pendingVerifications, totalBookings, completedBookings, cancelledBookings, disputedBookings },
      employment: { totalVacancies: totalJobs, activeVacancies: activeJobs, expiredVacancies: expiredJobs, applications, shortlistedCandidates: shortlisted, successfulPlacements: selected },
      finance: { grossTransactionVolume: payments._sum.amount?.toString() ?? "0.00", refunds: refunds._sum.amount?.toString() ?? "0.00", pendingPayouts: withdrawals._sum.amount?.toString() ?? "0.00", activeSubscriptions },
      operations: { pendingSupportTickets: tickets, openDisputes, moderationQueue: moderation, fraudAlerts: fraud, systemHealth: "NOT_CONFIGURED" },
    } });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { code: status === 401 ? "UNAUTHORIZED" : status === 403 ? "FORBIDDEN" : "INTERNAL_ERROR", message: (error as Error).message } }, { status });
  }
}
