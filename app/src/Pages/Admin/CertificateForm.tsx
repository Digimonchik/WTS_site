import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  getApiErrorMessage,
  getFieldErrors,
  statusOf,
} from "../../services/CertificatesService";
import type { CertificateInput, FieldErrors } from "../../services/CertificatesService";
import Button from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import TextArea from "../../ui/TextArea/TextArea";

import styles from "./AdminCertificatesPage.module.scss";

export const today = () => new Date().toLocaleDateString("uk-UA");

export const emptyCertificate = (): CertificateInput => ({
  name: "",
  bearer: "",
  seria: "",
  number: "",
  date: today(),
  description: "",
});

export function nextNumber(n: string): string {
  if (!/^\d+$/.test(n)) return "";
  return (BigInt(n) + 1n).toString().padStart(n.length, "0");
}

function validate(v: CertificateInput): FieldErrors {
  const e: FieldErrors = {};
  if (!v.name.trim()) e.name = "Вкажіть назву курсу";
  if (!v.bearer.trim()) e.bearer = "Вкажіть, кому виданий сертифікат";
  if (!v.seria.trim()) e.seria = "Вкажіть серію";
  else if (!/^[\p{L}\p{N}]{1,10}$/u.test(v.seria.trim())) e.seria = "Серія: 1–10 літер або цифр";
  if (!v.number.trim()) e.number = "Вкажіть номер";
  else if (!/^\d{1,20}$/.test(v.number.trim())) e.number = "Номер має складатися з цифр";
  if (!v.date.trim()) e.date = "Вкажіть дату видачі";
  if (!v.description.trim()) e.description = "Вкажіть опис";
  return e;
}

export interface CertificateFormHandle {
  focusBearer: () => void;
}

interface Props {
  initial: CertificateInput;
  submitLabel: string;
  onSubmit: (value: CertificateInput) => Promise<void>;
  onCancel?: () => void;
  afterSuccess?: (value: CertificateInput) => CertificateInput | null;
}

export const CertificateForm = forwardRef<CertificateFormHandle, Props>(function CertificateForm(
  { initial, submitLabel, onSubmit, onCancel, afterSuccess },
  ref
) {
  const [value, setValue] = useState<CertificateInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const bearerRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    focusBearer: () => bearerRef.current?.focus(),
  }));

  const set = (key: keyof CertificateInput) => (raw: string) => {
    let v = raw;
    if (key === "seria") v = raw.replace(/[^\p{L}\p{N}]/gu, "").toUpperCase();
    if (key === "number") v = raw.replace(/\D/g, "");
    setValue((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setFormError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, v.trim()])
    ) as CertificateInput;
    const local = validate(trimmed);
    if (Object.keys(local).length > 0) {
      setErrors(local);
      return;
    }

    setSaving(true);
    try {
      await onSubmit(trimmed);
      const next = afterSuccess?.(trimmed);
      if (next) {
        setValue(next);
        setErrors({});
      }
    } catch (e) {
      const fields = getFieldErrors(e);
      if (statusOf(e) === 409) {
        setErrors({ number: getApiErrorMessage(e, "Такий сертифікат уже є в базі") });
      } else if (Object.keys(fields).length > 0) {
        setErrors(fields);
      } else {
        setFormError(getApiErrorMessage(e, "Не вдалося зберегти сертифікат"));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.formGrid}>
        <div className={styles.full}>
          <Field
            label="Назва курсу"
            placeholder="Основи ресторанної справи"
            value={value.name}
            onChange={(e) => set("name")(e.target.value)}
            error={errors.name}
          />
        </div>
        <div className={styles.full}>
          <Field
            ref={bearerRef}
            label="Кому виданий"
            placeholder="Прізвище Ім’я По батькові"
            value={value.bearer}
            onChange={(e) => set("bearer")(e.target.value)}
            error={errors.bearer}
          />
        </div>
        <Field
          label="Серія"
          placeholder="АА"
          maxLength={10}
          value={value.seria}
          onChange={(e) => set("seria")(e.target.value)}
          error={errors.seria}
        />
        <Field
          label="Номер"
          placeholder="2127350"
          inputMode="numeric"
          maxLength={20}
          value={value.number}
          onChange={(e) => set("number")(e.target.value)}
          error={errors.number}
        />
        <Field
          label="Дата видачі"
          placeholder="25.08.2023"
          value={value.date}
          onChange={(e) => set("date")(e.target.value)}
          error={errors.date}
        />
        <div className={styles.full}>
          <TextArea
            label="Опис"
            placeholder="07-25.08.2023 р., 30 год., 1 кредит (ЄКТС)"
            value={value.description}
            onChange={(e) => set("description")(e.target.value)}
            error={errors.description}
          />
        </div>
      </div>

      {formError ? (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      ) : null}

      <div className={styles.formActions}>
        <Button type="submit" disabled={saving}>
          {saving ? "Зберігаємо…" : submitLabel}
        </Button>
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel} disabled={saving}>
            Скасувати
          </Button>
        ) : null}
      </div>
    </form>
  );
});

export default CertificateForm;
