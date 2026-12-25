"use client";

import {
  useActionState,
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ArrowRightIcon, Button, Input, MailIcon } from "@/components/ui";
import { requestPasswordResetAction } from "@/lib/auth/actions";
import { INITIAL_AUTH_FORM_STATE } from "@/lib/auth/form";
import { validateEmailOnly, type AuthFieldErrors } from "@/lib/auth/validation";
import styles from "./auth-form.module.css";

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordResetAction,
    INITIAL_AUTH_FORM_STATE,
  );
  const [email, setEmail] = useState("");
  const [clientErrors, setClientErrors] = useState<AuthFieldErrors>({});
  const fieldId = useId();
  const emailId = `${fieldId}-email`;
  const emailErrorId = `${emailId}-error`;

  const emailError = clientErrors.email ?? state.fieldErrors?.email;
  const formError = clientErrors.email ? undefined : state.formError;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const errors = validateEmailOnly(email);

    if (errors.email) {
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
        {isPending ? "Sending reset link…" : "Send reset link"}
        <ArrowRightIcon />
      </Button>
    </form>
  );
}
