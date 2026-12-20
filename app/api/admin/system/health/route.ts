import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPermission } from "@/lib/admin/authorization";

export async function GET() {
  try {
    const session = await requireAdminPermission("settings.manage").catch(() => null);
    if (!session) await requireAdminPermission("audit.read");
    let database: "HEALTHY" | "UNAVAILABLE" = "UNAVAILABLE";
    try { await prisma.$queryRaw`SELECT 1`; database = "HEALTHY"; } catch {}
    const components = [
      { component: "database", status: database, detail: database === "HEALTHY" ? "PostgreSQL connectivity verified" : "Database check failed" },
      { component: "paymentProvider", status: process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET ? "NOT_CONFIGURED" : "NOT_CONFIGURED", detail: "Connectivity has not been tested" },
      { component: "emailProvider", status: process.env.RESEND_API_KEY || process.env.SMTP_HOST ? "NOT_CONFIGURED" : "NOT_CONFIGURED", detail: "Delivery provider has not been health-tested" },
      { component: "realtime", status: process.env.PUSHER_APP_ID && process.env.PUSHER_APP_KEY && process.env.PUSHER_APP_SECRET ? "NOT_CONFIGURED" : "NOT_CONFIGURED", detail: "Realtime provider has not been health-tested" },
      { component: "storage", status: process.env.STORAGE_PROVIDER ? "NOT_CONFIGURED" : "NOT_CONFIGURED", detail: "Storage provider has not been health-tested" },
    ];
    await prisma.systemHealthCheck.createMany({ data: components.map((c) => ({ component: c.component, status: c.status as never, detail: c.detail })) });
    return NextResponse.json({ success: true, data: components, checkedAt: new Date().toISOString() });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return NextResponse.json({ success: false, error: { message: (error as Error).message } }, { status });
  }
}
