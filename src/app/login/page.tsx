import type { Metadata } from "next";
import { AuthForm, AuthShell } from "@/components/auth";

export const metadata: Metadata = {
  title: "Sign in · Lembar",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue writing."
      switchLink={{
        href: "/register",
        prompt: "New to Lembar?",
        label: "Create an account",
      }}
    >
      <AuthForm mode="login" />
    </AuthShell>
  );
}
