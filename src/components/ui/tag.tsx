"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { XIcon } from "./icons";
import styles from "./tag.module.css";

export interface TagProps extends ComponentProps<"span"> {
  removable?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
}

export function Tag({
  removable = false,
  onRemove,
  removeLabel,
  className,
  children,
  ...props
}: TagProps) {
  if (!removable) {
    return (
      <span className={cn(styles.tag, className)} {...props}>
        {children}
      </span>
    );
  }

  const fallbackLabel =
    typeof children === "string" ? `Remove tag ${children}` : "Remove tag";

  return (
    <span className={cn(styles.tag, styles.removable, className)} {...props}>
      {children}
      <button
        type="button"
        className={styles.remove}
        aria-label={removeLabel ?? fallbackLabel}
        onClick={onRemove}
      >
        <XIcon size={12} />
      </button>
    </span>
  );
}
