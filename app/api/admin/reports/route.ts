import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission, recordAdminAudit } from "@/lib/admin/authorization";

export async function GET() {
  try {
    await requireAdminPermission("reports.export");
    const jobs = await prisma.reportJob.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
    return NextResponse.json({ success: true, data: jobs });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdminPermission("reports.export");
    const body = await request.json();
    const reportTypes = ["USERS", "WORKERS", "EMPLOYERS", "BOOKINGS", "JOBS", "PAYMENTS", "COMMISSIONS", "REFUNDS", "VERIFICATIONS", "DISPUTES", "SUPPORT"];
    if (!reportTypes.includes(body.reportType) || !["CSV", "XLSX", "PDF"].includes(body.format)) return NextResponse.json({ success: false, error: { message: "Invalid report type or format" } }, { status: 400 });
    const job = await prisma.reportJob.create({ data: { requesterId: session.user.id, reportType: body.reportType, format: body.format, filters: body.filters ?? {} } });
    await recordAdminAudit({ actorId: session.user.id, action: "REPORT_REQUESTED", targetType: "ReportJob", targetId: job.id, metadata: { reportType: body.reportType, format: body.format } });
    return NextResponse.json({ success: true, data: job }, { status: 201 });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
