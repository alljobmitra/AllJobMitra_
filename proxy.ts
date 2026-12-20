import { NextRequest, NextResponse } from "next/server";

const sessionCookieNames = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method) && !pathname.startsWith("/api/webhooks") && !pathname.startsWith("/api/auth")) {
    const origin = request.headers.get("origin");
    if (origin) {
      const originUrl = new URL(origin);
      if (originUrl.origin !== new URL(request.url).origin) {
        return NextResponse.json({ success: false, error: { code: "CSRF", message: "Cross-origin request rejected" } }, { status: 403 });
      }
    }
  }
  const hasSession = sessionCookieNames.some((name) => Boolean(request.cookies.get(name)?.value));

  if ((pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) && !hasSession) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ success: false, error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/customer") || pathname.startsWith("/worker") || pathname.startsWith("/employer") || pathname.startsWith("/job-seeker") || pathname.startsWith("/business") || pathname.startsWith("/recruiter")) {
    if (!hasSession) {
      const login = new URL("/login", request.url);
      login.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*", "/admin/:path*", "/api/admin/:path*", "/dashboard/:path*", "/customer/:path*", "/worker/:path*", "/employer/:path*", "/job-seeker/:path*", "/business/:path*", "/recruiter/:path*"],
};
