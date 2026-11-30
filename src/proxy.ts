import { NextResponse, type NextRequest } from "next/server";

/**
 * Back-office only: optimistic redirect to the login page when there is no
 * session cookie. The session itself is verified against the database in the
 * admin layout, pages and server actions.
 */
export function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname === "/admin/login";
  if (isLogin || request.cookies.has("ad_session")) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: ["/admin/:path*"],
};
