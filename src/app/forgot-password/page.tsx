import type { Metadata } from "next";
import { AuthShell, ForgotPasswordForm } from "@/components/auth";

export const metadata: Metadata = {
  title: "Forgot password · Lembar",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      switchLink={{
        href: "/login",
        prompt: "Remembered your password?",
        label: "Sign in",
      }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
