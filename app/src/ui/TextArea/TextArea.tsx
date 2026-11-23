import { forwardRef, useId } from "react";
import type { ReactNode, TextareaHTMLAttributes } from "react";

import fieldStyles from "../Field/Field.module.scss";
import styles from "./TextArea.module.scss";

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
}

const cx = (...parts: Array<string | false | undefined>) =>
  parts.filter(Boolean).join(" ");

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  function TextArea({ label, hint, error, id, className, rows, value, ...rest }, ref) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const messageId = `${inputId}-message`;
    const message = error ?? hint;
    const lines =
      rows ?? Math.max(1, String(value ?? "").split("\n").length);

    return (
      <div className={fieldStyles.field}>
        <label className={fieldStyles.label} htmlFor={inputId}>
          {label}
        </label>

        <textarea
          {...rest}
          ref={ref}
          id={inputId}
          value={value}
          rows={lines}
          className={cx(
            fieldStyles.control,
            styles.textarea,
            Boolean(error) && fieldStyles.invalid,
            className
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
        />

        {message ? (
          <span className={error ? `${fieldStyles.message} ${fieldStyles.messageError}` : fieldStyles.message} id={messageId}>
            {message}
          </span>
        ) : null}
      </div>
    );
  }
);

export default TextArea;
