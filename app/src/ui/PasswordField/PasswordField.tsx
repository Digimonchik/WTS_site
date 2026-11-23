import { forwardRef, useId, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import fieldStyles from "../Field/Field.module.scss";
import styles from "./PasswordField.module.scss";

export interface PasswordRule {
  id: string;
  label: string;
  ok: boolean;
}

export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  error?: ReactNode;
  showLabel: string;
  hideLabel: string;
  rules?: PasswordRule[];
  rulesTouched?: boolean;
  rulesLabel?: string;
}

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { label, error, showLabel, hideLabel, rules, rulesTouched = false, rulesLabel, id, className, ...rest },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const rulesId = `${inputId}-rules`;
  const [visible, setVisible] = useState(false);
  const describedBy = [error ? errorId : null, rules?.length ? rulesId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={fieldStyles.field}>
      <label className={fieldStyles.label} htmlFor={inputId}>
        {label}
      </label>

      <div className={styles.wrap}>
        <input
          {...rest}
          ref={ref}
          id={inputId}
          type={visible ? "text" : "password"}
          className={cx(fieldStyles.control, styles.control, Boolean(error) && fieldStyles.invalid, className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-controls={inputId}
        >
          {visible ? hideLabel : showLabel}
        </button>
      </div>

      {error ? (
        <span className={cx(fieldStyles.message, fieldStyles.messageError)} id={errorId}>
          {error}
        </span>
      ) : null}

      {rules?.length ? (
        <ul className={styles.rules} id={rulesId} aria-label={rulesLabel}>
          {rules.map((rule) => {
            const state = rule.ok ? "ok" : rulesTouched ? "bad" : "idle";
            return (
              <li key={rule.id} className={cx(styles.rule, styles[state])}>
                <span className={styles.ruleMark} aria-hidden="true">
                  {state === "ok" ? "✓" : state === "bad" ? "×" : "·"}
                </span>
                {rule.label}
                {state !== "idle" ? (
                  <span className="visually-hidden">{rule.ok ? " — виконано" : " — не виконано"}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
});

export default PasswordField;
