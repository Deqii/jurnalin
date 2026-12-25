import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./stat-chip.module.css";

export interface StatChipProps extends ComponentProps<"span"> {
  icon?: ReactNode;
}

export function StatChip({
  icon,
  className,
  children,
  ...props
}: StatChipProps) {
  return (
    <span className={cn(styles.chip, className)} {...props}>
      {icon ? (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}
