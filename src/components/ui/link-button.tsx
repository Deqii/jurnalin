import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import styles from "./link-button.module.css";

type ButtonLinkButtonProps = Omit<ComponentProps<"button">, "className"> & {
  href?: undefined;
  className?: string;
};

type AnchorLinkButtonProps = Omit<ComponentProps<"a">, "className"> & {
  href: string;
  className?: string;
};

export type LinkButtonProps = ButtonLinkButtonProps | AnchorLinkButtonProps;

export function LinkButton(props: LinkButtonProps) {
  if (props.href !== undefined) {
    const { href, className, children, ...rest } = props;
    return (
      <a href={href} className={cn(styles.linkButton, className)} {...rest}>
        {children}
      </a>
    );
  }

  const { className, children, type = "button", ...rest } = props;
  return (
    <button type={type} className={cn(styles.linkButton, className)} {...rest}>
      {children}
    </button>
  );
}
