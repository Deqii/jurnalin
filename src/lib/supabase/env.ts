const REQUIRED_PUBLIC_ENV = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

export interface SupabasePublicEnv {
  url: string;
  anonKey: string;
}

export function getMissingPublicSupabaseEnv(): string[] {
  const missing: string[] = [];

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) {
    missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return missing;
}

export function validatePublicSupabaseEnv(): string[] {
  const missing = getMissingPublicSupabaseEnv();

  if (missing.length > 0) {
    const label = missing.length === 1 ? "variable is" : "variables are";
    console.error(
      `[supabase] Missing required environment ${label}: ${missing.join(
        ", ",
      )}. Copy .env.example to .env.local and set ${REQUIRED_PUBLIC_ENV.join(
        " and ",
      )} before using Supabase.`,
    );
  }

  return missing;
}

export function getPublicSupabaseEnv(): SupabasePublicEnv {
  const missing = getMissingPublicSupabaseEnv();

  if (missing.length > 0) {
    throw new Error(
      `[supabase] Missing required environment ${
        missing.length === 1 ? "variable" : "variables"
      }: ${missing.join(
        ", ",
      )}. Copy .env.example to .env.local and set the required Supabase values.`,
    );
  }

  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  };
}
