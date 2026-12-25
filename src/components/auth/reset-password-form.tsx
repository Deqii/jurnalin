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
  LinkButton,
} from "@/components/ui";
import { resetPasswordAction } from "@/lib/auth/actions";
import { INITIAL_AUTH_FORM_STATE } from "@/lib/auth/form";
import {
  PASSWORD_MIN_LENGTH,
  validateNewPassword,
  type AuthFieldErrors,
} from "@/lib/auth/validation";
import styles from "./auth-form.module.css";

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    resetPasswordAction,
    INITIAL_AUTH_FORM_STATE,
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<AuthFieldErrors>({});
  const fieldId = useId();
  const passwordId = `${fieldId}-password`;
  const confirmPasswordId = `${fieldId}-confirm-password`;
  const passwordErrorId = `${passwordId}-error`;
  const confirmPasswordErrorId = `${confirmPasswordId}-error`;

  const passwordError = clientErrors.password ?? state.fieldErrors?.password;
  const confirmPasswordError =
    clientErrors.confirmPassword ?? state.fieldErrors?.confirmPassword;
  const hasClientErrors = Boolean(
    clientErrors.password || clientErrors.confirmPassword,
  );
  const formError = hasClientErrors ? undefined : state.formError;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const errors = validateNewPassword({ password, confirmPassword });

    if (errors.password || errors.confirmPassword) {
      event.preventDefault();
      setClientErrors(errors);
      return;
    }

    setClientErrors({});
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
    setClientErrors((current) =>
      current.password ? { ...current, password: undefined } : current,
    );
  }

  function handleConfirmPasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setConfirmPassword(event.target.value);
    setClientErrors((current) =>
      current.confirmPassword
        ? { ...current, confirmPassword: undefined }
        : current,
    );
  }

  if (state.successMessage) {
    return (
      <div className={styles.form}>
        <p className={styles.success} role="status">
          {state.successMessage}
        </p>
        <Link href="/login" className={styles.primaryLink}>
          Continue to sign in
        </Link>
      </div>
    );
  }

  return (
    <form
      className={styles.form}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className={styles.field}>
        <label className={styles.label} htmlFor={passwordId}>
          New password
        </label>
        <Input
          id={passwordId}
          name="password"
          type={showPassword ? "text" : "password"}
          inputSize="lg"
          leadingIcon={<LockIcon />}
          placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
          autoComplete="new-password"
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
              aria-controls={`${passwordId} ${confirmPasswordId}`}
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

      <div className={styles.field}>
        <label className={styles.label} htmlFor={confirmPasswordId}>
          Confirm new password
        </label>
        <Input
          id={confirmPasswordId}
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          inputSize="lg"
          leadingIcon={<LockIcon />}
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          required
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
          aria-invalid={confirmPasswordError ? true : undefined}
          aria-describedby={
            confirmPasswordError ? confirmPasswordErrorId : undefined
          }
        />
        {confirmPasswordError ? (
          <p
            id={confirmPasswordErrorId}
            className={styles.fieldError}
            role="alert"
          >
            {confirmPasswordError}
          </p>
        ) : null}
      </div>

      {formError ? (
        <div className={styles.errorBlock}>
          <p className={styles.formError} role="alert">
            {formError}
          </p>
          {state.expired ? (
            <LinkButton href="/forgot-password">
              Request a new reset link
            </LinkButton>
          ) : null}
        </div>
      ) : null}

      <Button type="submit" size="lg" block disabled={isPending}>
        {isPending ? "Updating password…" : "Update password"}
        <ArrowRightIcon />
      </Button>
    </form>
  );
}
