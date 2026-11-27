import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE = "fds_access_token";
const protectedRoutes = ["/home", "/analises", "/usuarios"];
const authRoutes = ["/login", "/cadastro"];

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const hasToken = request.cookies.has(AUTH_COOKIE);
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  const isAuthRoute = authRoutes.includes(pathname);

  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(hasToken ? "/home" : "/login", request.url),
    );
  }

  if (pathname === "/login" && searchParams.get("session") === "expired") {
    const response = NextResponse.next();
    response.cookies.delete(AUTH_COOKIE);
    return response;
  }

  if (isProtectedRoute && !hasToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && hasToken) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/cadastro", "/home/:path*", "/analises/:path*", "/usuarios/:path*"],
};

