import { updateSession } from "@/lib/supabase/proxy";
import { type NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  // First, update the session
  const response = await updateSession(request);

  // Then apply middleware logic for route protection
  const { pathname } = request.nextUrl;

  // Get session from the request
  try {
    // Check if user is authenticated by looking at auth cookie
    const authCookie = request.cookies.get("sb-auth-token");
    const hasSession = !!authCookie;

    // If user is not logged in and trying to access protected /app routes, redirect to login
    if (!hasSession && pathname.startsWith("/app")) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }

    // If user is logged in and trying to access auth routes, redirect to home
    if (hasSession && pathname.startsWith("/auth")) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  } catch (error) {
    console.error("[v0] Error in proxy middleware:", error);
    // Continue without blocking on error
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3|wav)$).*)",
  ],
};
