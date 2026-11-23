import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";

import { useTexts } from "../../content/useText";
import type { TextKey } from "../../content/texts";
import ProfileService from "../../services/ProfileService";
import type { ProfileData } from "../../services/ProfileService";
import type { AppDispatch, RootState } from "../../store/ReduxStore";
import { setUserInfo } from "../../store/ReduxStore/authSlice";
import Button from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import { CabinetSection } from "./CabinetLayout";

import styles from "./Cabinet.module.scss";

type FieldName = keyof ProfileData;
type Errors = Partial<Record<FieldName, string>>;
type Status = "idle" | "saved" | "error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^(\+?[\d\s()-]{7,})?$/;

const FIELDS: { name: FieldName; label: TextKey; optional?: boolean; type?: string; autoComplete: string }[] = [
  { name: "lastName", label: "cabinet.last-name", autoComplete: "family-name" },
  { name: "firstName", label: "cabinet.first-name", autoComplete: "given-name" },
  { name: "patronymic", label: "cabinet.patronymic", optional: true, autoComplete: "additional-name" },
  { name: "email", label: "cabinet.email", type: "email", autoComplete: "email" },
  { name: "phone", label: "cabinet.phone", optional: true, type: "tel", autoComplete: "tel" },
];

const serverFieldErrors = (e: unknown) => {
  const response = (e as { response?: { status?: number; data?: { errors?: { path?: string }[] } } })?.response;
  const fields = new Set((response?.data?.errors ?? []).map((item) => item.path?.split(".")[0]));
  return { status: response?.status, fields };
};

export default function ProfileSection() {
  const t = useTexts();
  const dispatch = useDispatch<AppDispatch>();
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);

  const saved: ProfileData = {
    lastName: userInfo.lastName ?? "",
    firstName: userInfo.firstName ?? "",
    patronymic: userInfo.patronymic ?? "",
    email: userInfo.email ?? "",
    phone: userInfo.phone ?? "",
  };

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ProfileData>(saved);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [saving, setSaving] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);
  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});
  const errorRef = useRef<HTMLParagraphElement>(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (editing) inputs.current.lastName?.focus();
    else if (returnFocus.current) editRef.current?.focus();
    returnFocus.current = false;
  }, [editing]);

  useEffect(() => {
    if (status === "error") errorRef.current?.focus();
  }, [status]);

  const startEdit = () => {
    setForm(saved);
    setErrors({});
    setStatus("idle");
    setEditing(true);
  };

  const cancel = () => {
    returnFocus.current = true;
    setErrors({});
    setStatus("idle");
    setEditing(false);
  };

  const validate = (data: ProfileData): Errors => {
    const next: Errors = {};
    if (!data.lastName.trim()) next.lastName = t("cabinet.required");
    if (!data.firstName.trim()) next.firstName = t("cabinet.required");
    if (!EMAIL.test(data.email.trim())) next.email = t("cabinet.email-invalid");
    if (!PHONE.test(data.phone.trim())) next.phone = t("cabinet.phone-invalid");
    return next;
  };

  const focusFirst = (next: Errors) => {
    const first = FIELDS.find((field) => next[field.name]);
    if (first) inputs.current[first.name]?.focus();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length) {
      setStatus("idle");
      focusFirst(next);
      return;
    }

    setSaving(true);
    try {
      const data = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, value.trim()])
      ) as unknown as ProfileData;
      const info = await ProfileService.update(data);
      dispatch(setUserInfo({ ...userInfo, ...info }));
      returnFocus.current = true;
      setStatus("saved");
      setEditing(false);
    } catch (e) {
      const { status: code, fields } = serverFieldErrors(e);
      if (code === 409) {
        const taken = { email: t("cabinet.email-taken") };
        setErrors(taken);
        setStatus("idle");
        focusFirst(taken);
      } else if (code === 400 && fields.size) {
        const fromServer: Errors = {};
        if (fields.has("email")) fromServer.email = t("cabinet.email-invalid");
        if (fields.has("phone")) fromServer.phone = t("cabinet.phone-invalid");
        if (fields.has("lastName")) fromServer.lastName = t("cabinet.required");
        if (fields.has("firstName")) fromServer.firstName = t("cabinet.required");
        setErrors(fromServer);
        setStatus("idle");
        focusFirst(fromServer);
      } else {
        setStatus("error");
      }
    } finally {
      setSaving(false);
    }
  };

  const update = (name: FieldName, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const labelOf = (field: (typeof FIELDS)[number]) =>
    field.optional ? `${t(field.label)} ${t("cabinet.optional")}` : t(field.label);

  return (
    <CabinetSection title={t("cabinet.tab-profile")} lead={t("cabinet.profile-lead")}>
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>{t("cabinet.contacts-title")}</h2>
            <p className={styles.cardLead}>{t("cabinet.contacts-lead")}</p>
          </div>
          {editing ? null : (
            <Button ref={editRef} variant="secondary" onClick={startEdit}>
              {t("cabinet.edit")}
            </Button>
          )}
        </div>

        <div role="status" className={styles.live}>
          {status === "saved" ? (
            <p className={`${styles.banner} ${styles.bannerSuccess}`}>
              <span aria-hidden="true">✓ </span>
              {t("cabinet.saved")}
            </p>
          ) : null}
        </div>
        {status === "error" ? (
          <p ref={errorRef} tabIndex={-1} role="alert" className={`${styles.banner} ${styles.bannerError}`}>
            {t("cabinet.save-error")}
          </p>
        ) : null}

        <p className={styles.note}>{t("cabinet.note")}</p>

        {editing ? (
          <form className={styles.form} onSubmit={submit} noValidate>
            <div className={styles.grid}>
              {FIELDS.map((field) => (
                <Field
                  key={field.name}
                  ref={(el) => {
                    inputs.current[field.name] = el;
                  }}
                  label={t(field.label)}
                  optionalText={field.optional ? t("cabinet.optional") : undefined}
                  type={field.type ?? "text"}
                  autoComplete={field.autoComplete}
                  value={form[field.name]}
                  onChange={(e) => update(field.name, e.target.value)}
                  error={errors[field.name]}
                  required={!field.optional}
                />
              ))}
            </div>
            <div className={styles.formActions}>
              <Button type="submit" disabled={saving}>
                {saving ? t("cabinet.saving") : t("cabinet.save")}
              </Button>
              <Button variant="secondary" onClick={cancel} disabled={saving}>
                {t("cabinet.cancel")}
              </Button>
            </div>
          </form>
        ) : (
          <dl className={styles.grid}>
            {FIELDS.map((field) => (
              <div key={field.name} className={styles.item}>
                <dt className={styles.term}>{labelOf(field)}</dt>
                <dd className={saved[field.name] ? styles.value : `${styles.value} ${styles.valueEmpty}`}>
                  {saved[field.name] || t("cabinet.empty-value")}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </CabinetSection>
  );
}
