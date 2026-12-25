import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import styles from "./empty-state.module.css";

export type EmptyStateProps = ComponentProps<"div">;

export function EmptyState({ className, ...props }: EmptyStateProps) {
  return <div className={cn(styles.emptyState, className)} {...props} />;
}
