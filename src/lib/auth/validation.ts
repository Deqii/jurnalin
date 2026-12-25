export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthFieldErrors {
  email?: string;
  password?: string;
}

export function validateEmail(email: string): string | undefined {
  const value = email.trim();

  if (!value) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(value)) {
    return "Enter a valid email address, like name@example.com.";
  }

  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) return "Enter your password.";
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  }

  return undefined;
}

export function validateCredentials({
  email,
  password,
}: AuthCredentials): AuthFieldErrors {
  const fieldErrors: AuthFieldErrors = {};
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);

  if (emailError) fieldErrors.email = emailError;
  if (passwordError) fieldErrors.password = passwordError;

  return fieldErrors;
}

export function hasFieldErrors(fieldErrors: AuthFieldErrors): boolean {
  return Boolean(fieldErrors.email || fieldErrors.password);
}
