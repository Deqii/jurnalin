import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import styles from "./card.module.css";

export type CardProps = ComponentProps<"div">;

export function Card({ className, ...props }: CardProps) {
  return <div className={cn(styles.card, className)} {...props} />;
}
