export const PROTECTED_ROUTE_PREFIXES = [
  "/home",
  "/entries",
  "/editor",
  "/settings",
] as const;

export const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
] as const;

export const PASSWORD_RESET_PATH = "/reset-password";
export const AUTH_CALLBACK_PATH = "/auth/callback";

export const AUTH_REDIRECTS = {
  signIn: "/home",
  register: "/editor?prompt=starter",
  signOut: "/login",
} as const;

function normalizePathname(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function isProtectedPath(pathname: string): boolean {
  const path = normalizePathname(pathname);

  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

export function isAuthPath(pathname: string): boolean {
  const path = normalizePathname(pathname);

  return AUTH_ROUTES.some(
    (route) => path === route || path.startsWith(`${route}/`),
  );
}
