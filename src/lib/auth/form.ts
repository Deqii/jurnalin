import type { AuthFieldErrors } from "./validation";

export interface AuthFormState {
  formError?: string;
  fieldErrors?: AuthFieldErrors;
  successMessage?: string;
}

export const INITIAL_AUTH_FORM_STATE: AuthFormState = {};
