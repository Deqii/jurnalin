import type { ComponentProps, ReactNode } from "react";
import { signOutAction } from "@/lib/auth/actions";

export interface SignOutButtonProps extends Omit<
  ComponentProps<"button">,
  "type"
> {
  children?: ReactNode;
}

export function SignOutButton({
  children = "Sign out",
  ...props
}: SignOutButtonProps) {
  return (
    <form action={signOutAction}>
      <button type="submit" {...props}>
        {children}
      </button>
    </form>
  );
}
