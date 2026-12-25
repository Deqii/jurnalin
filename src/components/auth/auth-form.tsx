"use client";

import Link from "next/link";
import {
  useActionState,
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  ArrowRightIcon,
  Button,
  EyeIcon,
  EyeOffIcon,
  Input,
  LockIcon,
  MailIcon,
} from "@/components/ui";
import { signInAction, signUpAction } from "@/lib/auth/actions";
import { INITIAL_AUTH_FORM_STATE } from "@/lib/auth/form";
import {
  PASSWORD_MIN_LENGTH,
  validateCredentials,
  type AuthFieldErrors,
} from "@/lib/auth/validation";
import styles from "./auth-form.module.css";

export type AuthFormMode = "login" | "register";

export interface AuthFormProps {
  mode: AuthFormMode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const action = mode === "login" ? signInAction : signUpAction;
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_AUTH_FORM_STATE,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<AuthFieldErrors>({});
  const fieldId = useId();

  const emailId = `${fieldId}-email`;
  const passwordId = `${fieldId}-password`;
  const emailErrorId = `${emailId}-error`;
  const passwordErrorId = `${passwordId}-error`;

  const emailError = clientErrors.email ?? state.fieldErrors?.email;
  const passwordError = clientErrors.password ?? state.fieldErrors?.password;
  const hasClientErrors = Boolean(clientErrors.email || clientErrors.password);
  const formError = hasClientErrors ? undefined : state.formError;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const errors = validateCredentials({ email, password });

    if (errors.email || errors.password) {
      event.preventDefault();
      setClientErrors(errors);
      return;
    }

    setClientErrors({});
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    setClientErrors((current) =>
      current.email ? { ...current, email: undefined } : current,
    );
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
    setClientErrors((current) =>
      current.password ? { ...current, password: undefined } : current,
    );
  }

  const isLogin = mode === "login";
  const submitLabel = isPending
    ? isLogin
      ? "Signing in…"
      : "Creating account…"
    : isLogin
      ? "Sign in"
      : "Create account";

  return (
    <form
      className={styles.form}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className={styles.field}>
        <label className={styles.label} htmlFor={emailId}>
          Email
        </label>
        <Input
          id={emailId}
          name="email"
          type="email"
          inputSize="lg"
          leadingIcon={<MailIcon />}
          placeholder="name@example.com"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={handleEmailChange}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? emailErrorId : undefined}
        />
        {emailError ? (
          <p id={emailErrorId} className={styles.fieldError} role="alert">
            {emailError}
          </p>
        ) : null}
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor={passwordId}>
            Password
          </label>
          {isLogin ? (
            <Link className={styles.labelLink} href="/forgot-password">
              Forgot password?
            </Link>
          ) : null}
        </div>
        <Input
          id={passwordId}
          name="password"
          type={showPassword ? "text" : "password"}
          inputSize="lg"
          leadingIcon={<LockIcon />}
          placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
          autoComplete={isLogin ? "current-password" : "new-password"}
          minLength={PASSWORD_MIN_LENGTH}
          required
          value={password}
          onChange={handlePasswordChange}
          aria-invalid={passwordError ? true : undefined}
          aria-describedby={passwordError ? passwordErrorId : undefined}
          trailing={
            <button
              type="button"
              className={styles.toggle}
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              aria-controls={passwordId}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          }
        />
        {passwordError ? (
          <p id={passwordErrorId} className={styles.fieldError} role="alert">
            {passwordError}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      ) : null}

      {state.successMessage ? (
        <p className={styles.success} role="status">
          {state.successMessage}
        </p>
      ) : null}

      <Button type="submit" size="lg" block disabled={isPending}>
        {submitLabel}
        <ArrowRightIcon />
      </Button>
    </form>
  );
}
