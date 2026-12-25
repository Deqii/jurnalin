import type { AuthFieldErrors } from "./validation";

export interface AuthFormState {
  formError?: string;
  fieldErrors?: AuthFieldErrors;
  successMessage?: string;
  expired?: boolean;
}

export const INITIAL_AUTH_FORM_STATE: AuthFormState = {};

export const PASSWORD_RESET_REQUESTED_MESSAGE =
  "If an account exists for that email, we've sent password reset instructions. Check your inbox.";

export const PASSWORD_RESET_EXPIRED_MESSAGE =
  "This password reset link is invalid or has expired. Request a new link to continue.";

export const PASSWORD_RESET_SUCCESS_MESSAGE =
  "Your password has been updated. Sign in with your new password.";
