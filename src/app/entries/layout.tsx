import type { ReactNode } from "react";
import { AppShell } from "@/components/shell";

export const instant = false;

export default function EntriesLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
