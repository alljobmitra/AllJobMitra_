import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  if (!process.env.DATABASE_URL)
    return NextResponse.json({ success: false, message: "Database is not configured" }, { status: 503 });
  const [customerBookings, workerProfile, applications, savedJobs, interviews, unreadNotifications] = await Promise.all(
    [
      prisma.booking.count({ where: { customerId: session.user.id } }),
      prisma.workerProfile.findUnique({ where: { userId: session.user.id }, select: { id: true } }),
      prisma.jobApplication.count({ where: { applicantId: session.user.id } }),
      prisma.savedJob.count({ where: { userId: session.user.id } }),
      prisma.interview.count({
        where: { application: { applicantId: session.user.id }, scheduledAt: { gte: new Date() } },
      }),
      prisma.notification.count({ where: { userId: session.user.id, isRead: false } }),
    ],
  );
  const workerRequests = workerProfile
    ? await prisma.booking.count({ where: { workerProfileId: workerProfile.id } })
    : 0;
  return NextResponse.json({
    success: true,
    data: {
      customerBookings,
      workerRequests,
      applications,
      savedJobs,
      upcomingInterviews: interviews,
      unreadNotifications,
    },
  });
}
