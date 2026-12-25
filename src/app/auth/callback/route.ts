import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { AUTH_ROUTES, PASSWORD_RESET_PATH } from "@/lib/auth/routes";
import { createClient } from "@/lib/supabase/server";

const SUPPORTED_OTP_TYPES: EmailOtpType[] = [
  "recovery",
  "signup",
  "email",
  "invite",
  "magiclink",
  "email_change",
];

function normalizeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/home";
  }

  return next;
}

function isSafeRedirectTarget(path: string): boolean {
  if (path === PASSWORD_RESET_PATH) return true;

  return AUTH_ROUTES.some(
    (route) => path === route || path.startsWith(`${route}/`),
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const nextPath = normalizeNextPath(searchParams.get("next"));
  const isPasswordRecovery = nextPath === PASSWORD_RESET_PATH;
  const successPath = isSafeRedirectTarget(nextPath) ? nextPath : "/home";
  const failureUrl = request.nextUrl.clone();

  if (isPasswordRecovery) {
    failureUrl.pathname = PASSWORD_RESET_PATH;
    failureUrl.search = "?error=expired";
  } else {
    failureUrl.pathname = "/login";
    failureUrl.search = "";
  }

  try {
    const supabase = await createClient();
    let isVerified = false;

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      isVerified = !error;

      if (error) {
        console.error("[auth] Code exchange failed:", error.message);
      }
    } else if (
      tokenHash &&
      type &&
      SUPPORTED_OTP_TYPES.includes(type as EmailOtpType)
    ) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as EmailOtpType,
      });
      isVerified = !error;

      if (error) {
        console.error("[auth] Recovery token verification failed:", error.message);
      }
    }

    if (!isVerified) {
      return NextResponse.redirect(failureUrl);
    }

    const successUrl = request.nextUrl.clone();
    successUrl.pathname = successPath;
    successUrl.search = "";

    return NextResponse.redirect(successUrl);
  } catch (error) {
    console.error(
      "[auth] Callback handling failed:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.redirect(failureUrl);
  }
}
