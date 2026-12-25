import { NextResponse, type NextRequest } from "next/server";
import { isAuthPath, isProtectedPath } from "@/lib/auth/routes";
import { updateSession } from "@/lib/supabase/middleware";

function redirectWithCookies(
  request: NextRequest,
  pathname: string,
  source: NextResponse,
): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";

  const redirect = NextResponse.redirect(url);
  source.cookies.getAll().forEach((cookie) => {
    redirect.cookies.set(cookie);
  });

  return redirect;
}

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!user && isProtectedPath(pathname)) {
    return redirectWithCookies(request, "/login", response);
  }

  if (user && isAuthPath(pathname)) {
    return redirectWithCookies(request, "/home", response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|favicon.svg|.*\\.(?:png|jpe?g|gif|webp|svg|ico|woff2?)$).*)",
  ],
};
