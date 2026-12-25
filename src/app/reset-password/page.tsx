import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell, ResetPasswordForm } from "@/components/auth";
import { PASSWORD_RESET_EXPIRED_MESSAGE } from "@/lib/auth/form";
import { createClient } from "@/lib/supabase/server";
import styles from "./reset-password.module.css";

export const metadata: Metadata = {
  title: "Reset password · Lembar",
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <AuthShell
      title="Reset your password"
      subtitle="Choose a new password for your account."
      switchLink={{
        href: "/login",
        prompt: "Remembered your password?",
        label: "Sign in",
      }}
    >
      <Suspense
        fallback={
          <p className={styles.status} role="status">
            Checking your reset link…
          </p>
        }
      >
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function ResetPasswordContent({
  searchParams,
}: ResetPasswordPageProps) {
  const { error } = await searchParams;
  let hasRecoverySession = false;

  if (!error) {
    try {
      const supabase = await createClient();
      const { data, error: userError } = await supabase.auth.getUser();
      hasRecoverySession = Boolean(data.user) && !userError;
    } catch (caughtError) {
      console.error(
        "[auth] Unable to verify recovery session:",
        caughtError instanceof Error ? caughtError.message : caughtError,
      );
    }
  }

  if (!hasRecoverySession) {
    return (
      <div className={styles.expired}>
        <p className={styles.expiredMessage} role="alert">
          {PASSWORD_RESET_EXPIRED_MESSAGE}
        </p>
        <div className={styles.expiredActions}>
          <Link className={styles.primaryLink} href="/forgot-password">
            Request a new link
          </Link>
          <Link className={styles.secondaryLink} href="/login">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
