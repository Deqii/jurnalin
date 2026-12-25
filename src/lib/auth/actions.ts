"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AuthFormState } from "./form";
import { AUTH_REDIRECTS } from "./routes";
import { hasFieldErrors, validateCredentials } from "./validation";

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function mapAuthError(message: string | undefined): string {
  const normalized = (message ?? "").toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Confirm your email address before signing in.";
  }

  if (
    normalized.includes("user already registered") ||
    normalized.includes("already registered")
  ) {
    return "An account with this email already exists. Try signing in instead.";
  }

  if (
    normalized.includes("password should be") ||
    normalized.includes("weak password")
  ) {
    return "Choose a stronger password with at least 8 characters.";
  }

  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  if (
    normalized.includes("invalid email") ||
    normalized.includes("unable to validate email")
  ) {
    return "Enter a valid email address.";
  }

  return "Something went wrong. Please try again.";
}

export async function signInAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = getFormString(formData, "email").trim();
  const password = getFormString(formData, "password");
  const fieldErrors = validateCredentials({ email, password });

  if (hasFieldErrors(fieldErrors)) {
    return { fieldErrors };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { formError: mapAuthError(error.message) };
    }
  } catch (error) {
    console.error(
      "[auth] Sign in failed:",
      error instanceof Error ? error.message : error,
    );
    return {
      formError: "We could not sign you in right now. Please try again.",
    };
  }

  redirect(AUTH_REDIRECTS.signIn);
}

export async function signUpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = getFormString(formData, "email").trim();
  const password = getFormString(formData, "password");
  const fieldErrors = validateCredentials({ email, password });

  if (hasFieldErrors(fieldErrors)) {
    return { fieldErrors };
  }

  let hasSession = false;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return { formError: mapAuthError(error.message) };
    }

    hasSession = Boolean(data.session);
  } catch (error) {
    console.error(
      "[auth] Sign up failed:",
      error instanceof Error ? error.message : error,
    );
    return {
      formError:
        "We could not create your account right now. Please try again.",
    };
  }

  if (hasSession) {
    redirect(AUTH_REDIRECTS.register);
  }

  return {
    successMessage:
      "Check your inbox to confirm your email address, then sign in.",
  };
}

export async function signOutAction(): Promise<void> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("[auth] Sign out failed:", error.message);
      const { error: localError } = await supabase.auth.signOut({
        scope: "local",
      });

      if (localError) {
        console.error("[auth] Local sign out failed:", localError.message);
      }
    }
  } catch (error) {
    console.error(
      "[auth] Sign out failed:",
      error instanceof Error ? error.message : error,
    );
  }

  redirect(AUTH_REDIRECTS.signOut);
}
