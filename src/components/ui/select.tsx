import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import styles from "./select.module.css";

export type SelectProps = ComponentProps<"select">;

export function Select({ className, ...props }: SelectProps) {
  return <select className={cn(styles.select, className)} {...props} />;
}
