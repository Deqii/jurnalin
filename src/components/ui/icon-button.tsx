import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import styles from "./icon-button.module.css";

export interface IconButtonProps extends Omit<
  ComponentProps<"button">,
  "aria-label"
> {
  label: string;
}

export function IconButton({
  label,
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(styles.iconButton, className)}
      {...props}
    />
  );
}
