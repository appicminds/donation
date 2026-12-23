import { NextResponse, type NextRequest } from "next/server";
import { afterResetTarget } from "@/lib/auth/afterReset";

/** 2-step views that send the person back to `?back=` when done. */
const TOTP_VIEWS = new Set(["/admin/setup-totp", "/admin/verify-totp"]);

/**
 * Passes the pathname to server components as a header. payload-totp needs it
 * to avoid redirect loops between its setup/verify views.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  // Right after choosing a password from an emailed link. Mail-only staff go to Webmail,
  // where 2-step is optional for them. Others set up 2-step, then land on the dashboard rather
  // than the used link ("Already logged in").
  if (TOTP_VIEWS.has(pathname) && searchParams.get("back")?.startsWith("/admin/reset/")) {
    const target = afterResetTarget(request.cookies.get("payload-token")?.value);
    const url = request.nextUrl.clone();
    if (target === "/webmail/inbox" && pathname === "/admin/setup-totp") {
      url.pathname = target;
      url.search = "";
    } else {
      url.searchParams.set("back", "/admin");
    }
    return NextResponse.redirect(url);
  }
  // Signing in always lands on the dashboard, not the page the session ended on.
  if (pathname === "/admin/login" && searchParams.has("redirect")) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("redirect");
    return NextResponse.redirect(url);
  }
  const response = NextResponse.next();
  response.headers.append("x-pathname", pathname);
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
