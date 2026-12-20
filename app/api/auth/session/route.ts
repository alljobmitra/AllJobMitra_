import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ success: true, data: { authenticated: false, user: null } });
  return NextResponse.json({
    success: true,
    data: {
      authenticated: true,
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        roles: session.user.roles,
      },
    },
  });
}
