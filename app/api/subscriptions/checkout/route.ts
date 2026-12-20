import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  const parsed = z.object({ planId: z.string().min(1) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ success: false, message: "Invalid subscription plan" }, { status: 400 });
  const plan = await prisma.subscriptionPlan.findFirst({ where: { id: parsed.data.planId, active: true } });
  if (!plan) return NextResponse.json({ success: false, message: "Subscription plan not found" }, { status: 404 });
  return NextResponse.json(
    {
      success: false,
      message: "Razorpay subscription checkout is awaiting provider credentials and plan configuration",
      data: { planId: plan.id, price: plan.price.toString(), currency: plan.currency },
    },
    { status: 503 },
  );
}
