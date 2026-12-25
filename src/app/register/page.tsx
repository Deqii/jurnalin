import type { Metadata } from "next";
import { AuthForm, AuthShell } from "@/components/auth";

export const metadata: Metadata = {
  title: "Create an account · Lembar",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your journal"
      subtitle="A quiet place to write every day."
      switchLink={{
        href: "/login",
        prompt: "Already have an account?",
        label: "Sign in",
      }}
    >
      <AuthForm mode="register" />
    </AuthShell>
  );
}
