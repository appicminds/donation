import { NextResponse, type NextRequest } from "next/server";

/** 2-step views that send the person back to `?back=` when done. */
const TOTP_VIEWS = new Set(["/admin/setup-totp", "/admin/verify-totp"]);

/**
 * Passes the pathname to server components as a header. payload-totp needs it
 * to avoid redirect loops between its setup/verify views.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  // After choosing a password from an emailed link, the 2-step setup would send the
  // person back to that used link ("Already logged in"). Send them to the dashboard.
  if (TOTP_VIEWS.has(pathname) && searchParams.get("back")?.startsWith("/admin/reset/")) {
    const url = request.nextUrl.clone();
    url.searchParams.set("back", "/admin");
    return NextResponse.redirect(url);
  }
  const response = NextResponse.next();
  response.headers.append("x-pathname", pathname);
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
