export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validatePublicSupabaseEnv } = await import("./lib/supabase/env");
    validatePublicSupabaseEnv();
  }
}
