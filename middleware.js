// middleware.js
import { NextResponse } from "next/server";
import { updateSession } from "./utils/supabase/middleware";

export async function middleware(request) {
  const { response, session } = await updateSession(request);

  const { pathname } = request.nextUrl;

  // Public pages
  const publicPaths = ["/login", "/signup", "/successful"];

  const isPublic = publicPaths.some((p) => pathname.startsWith(p));

  // Redirect unauthenticated users to /signin for private pages
  if (!session && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Prevent signed-in users from opening auth pages
  if (session && isPublic) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // If updateSession already set cookies on response, return that.
  // Otherwise return NextResponse.next()
  return response ?? NextResponse.next();
}

export const config = {
  matcher:
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
};
