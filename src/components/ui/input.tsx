import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./input.module.css";

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  inputSize?: "md" | "lg";
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
  wrapperClassName?: string;
}

export function Input({
  inputSize = "md",
  leadingIcon,
  trailing,
  wrapperClassName,
  className,
  ...props
}: InputProps) {
  const input = (
    <input
      className={cn(
        styles.input,
        inputSize === "lg" && styles.large,
        Boolean(leadingIcon) && styles.hasLeading,
        Boolean(trailing) && styles.hasTrailing,
        className,
      )}
      {...props}
    />
  );

  if (!leadingIcon && !trailing) return input;

  return (
    <span className={cn(styles.control, wrapperClassName)}>
      {leadingIcon ? (
        <span className={styles.leading} aria-hidden="true">
          {leadingIcon}
        </span>
      ) : null}
      {input}
      {trailing ? <span className={styles.trailing}>{trailing}</span> : null}
    </span>
  );
}
