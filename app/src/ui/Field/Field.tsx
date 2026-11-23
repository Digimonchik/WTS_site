import { forwardRef, useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import styles from "./Field.module.scss";

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  optionalText?: string;
}

const cx = (...parts: Array<string | false | undefined>) =>
  parts.filter(Boolean).join(" ");

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, optionalText, id, className, ...rest },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
        {optionalText ? (
          <span className={styles.optional}> {optionalText}</span>
        ) : null}
      </label>

      <input
        {...rest}
        ref={ref}
        id={inputId}
        className={cx(styles.control, Boolean(error) && styles.invalid, className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
      />

      {message ? (
        <span className={cx(styles.message, Boolean(error) && styles.messageError)} id={messageId}>
          {message}
        </span>
      ) : null}
    </div>
  );
});

export default Field;
