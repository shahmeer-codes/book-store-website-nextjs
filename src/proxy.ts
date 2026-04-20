import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const USER_JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-for-user-auth"
);

const ADMIN_JWT_SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || "fallback-secret-for-dev-only-change-in-prod"
);

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Admin Routes
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const isPublicAdminRoute = pathname === "/admin/login" || pathname === "/api/admin/login";
    if (isPublicAdminRoute) return NextResponse.next();

    const adminToken = req.cookies.get("admin_token")?.value;
    const userToken = req.cookies.get("auth_token")?.value;

    // Try Admin Token first (Direct Admin Login)
    if (adminToken) {
      try {
        await jwtVerify(adminToken, ADMIN_JWT_SECRET);
        return NextResponse.next();
      } catch (err) {
        // Fall through to user token check
      }
    }

    // Try User Token (Landing Page Login with Admin Role)
    if (userToken) {
      try {
        const { payload } = await jwtVerify(userToken, USER_JWT_SECRET);
        if (payload.role === "admin") {
          return NextResponse.next();
        }
      } catch (err) {
        // Fall through to redirect
      }
    }

    // If neither works, redirect
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized: Admin session required" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  // 2. User Protected Routes
  const isUserProtectedRoute = pathname.startsWith("/dashboard") || 
                             pathname.startsWith("/api/wishlist") || 
                             pathname.startsWith("/api/orders"); // Add more as needed

  if (isUserProtectedRoute) {
    const userToken = req.cookies.get("auth_token")?.value;
    if (!userToken) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized: Login required" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/login", req.url));
    }

    try {
      await jwtVerify(userToken, USER_JWT_SECRET);
      return NextResponse.next();
    } catch (err) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized: Invalid session" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
