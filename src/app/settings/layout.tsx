import type { ReactNode } from "react";
import { AppShell } from "@/components/shell";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
