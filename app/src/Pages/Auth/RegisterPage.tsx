import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { useTexts } from "../../content/useText";
import type { AppDispatch } from "../../store/ReduxStore";
import { registration } from "../../store/ReduxStore/authSlice";
import type { AuthError } from "../../store/ReduxStore/authSlice";
import Field from "../../ui/Field/Field";
import PasswordField from "../../ui/PasswordField/PasswordField";
import Button from "../../ui/Button/Button";
import Modal from "../../ui/Modal/Modal";
import { useAuthFlow } from "./AuthLayout";

import styles from "./Auth.module.scss";

type FieldKey = "lastName" | "firstName" | "patronymic" | "email" | "password" | "consent";
type Form = Record<Exclude<FieldKey, "consent">, string> & { consent: boolean };
type Errors = Partial<Record<FieldKey, string>>;
type Stage = "form" | "loading" | "failed" | "done";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ORDER: FieldKey[] = ["lastName", "firstName", "patronymic", "email", "password", "consent"];

export const passwordChecks = (password: string) => ({
  length: password.length >= 8,
  cases: /\p{Ll}/u.test(password) && /\p{Lu}/u.test(password),
  digit: /\d/.test(password),
});

export default function RegisterPage() {
  const t = useTexts();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { setBusy } = useAuthFlow();
  const [form, setForm] = useState<Form>({
    lastName: "",
    firstName: "",
    patronymic: "",
    email: "",
    password: "",
    consent: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [emailTaken, setEmailTaken] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [stage, setStage] = useState<Stage>("form");
  const refs = useRef<Partial<Record<FieldKey, HTMLInputElement | null>>>({});
  const focusAfter = useRef<FieldKey | null>(null);

  const checks = passwordChecks(form.password);
  const rules = [
    { id: "length", label: t("auth.rule-length"), ok: checks.length },
    { id: "cases", label: t("auth.rule-cases"), ok: checks.cases },
    { id: "digit", label: t("auth.rule-digit"), ok: checks.digit },
  ];

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (key === "email") setEmailTaken(false);
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!form.lastName.trim()) next.lastName = t("auth.required");
    if (!form.firstName.trim()) next.firstName = t("auth.required");
    if (!form.email.trim()) next.email = t("auth.required");
    else if (!EMAIL.test(form.email.trim())) next.email = t("auth.email-invalid");
    if (!checks.length || !checks.cases || !checks.digit) next.password = t("auth.password-weak");
    if (!form.consent) next.consent = t("auth.consent-required");
    return next;
  };

  const focusFirst = (errs: Errors) => {
    const key = ORDER.find((k) => errs[k]);
    if (key) refs.current[key]?.focus();
  };

  const send = async () => {
    setBusy(true);
    setStage("loading");
    const result = await dispatch(
      registration({
        lastName: form.lastName.trim(),
        firstName: form.firstName.trim(),
        patronymic: form.patronymic.trim(),
        email: form.email.trim(),
        password: form.password,
      })
    );

    if (registration.fulfilled.match(result)) {
      setStage("done");
      return;
    }

    setBusy(false);
    const error = result.payload as AuthError | undefined;
    if (error?.status === 409 && /пошт/i.test(error.message)) {
      setEmailTaken(true);
      setErrors({ email: t("auth.email-taken") });
      focusAfter.current = "email";
      setStage("form");
    } else if (error?.status === 400 && Object.keys(error.fields).length > 0) {
      const next: Errors = {};
      for (const [key, message] of Object.entries(error.fields)) {
        if ((ORDER as string[]).includes(key)) next[key as FieldKey] = message;
      }
      setErrors(next);
      focusAfter.current = ORDER.find((k) => next[k]) ?? null;
      setStage("form");
    } else {
      setStage("failed");
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setPasswordTouched(true);
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirst(next);
      return;
    }
    send();
  };

  const goToCabinet = () => navigate("/cabinet", { replace: true });

  const modal =
    stage === "loading"
      ? { tone: "loading" as const, title: t("auth.register-loading-title"), text: t("auth.loading-text") }
      : stage === "failed"
        ? { tone: "error" as const, title: t("auth.register-failed-title"), text: t("auth.register-failed-text") }
        : stage === "done"
          ? { tone: "success" as const, title: t("auth.register-done-title"), text: t("auth.register-done-text") }
          : null;

  return (
    <>
      <header className={styles.head}>
        <h1 className={styles.title}>{t("auth.register-title")}</h1>
        <p className={styles.lead}>{t("auth.register-lead")}</p>
      </header>

      <form className={styles.form} onSubmit={submit} noValidate>
        <Field
          ref={(el) => {
            refs.current.lastName = el;
          }}
          label={t("auth.last-name")}
          placeholder={t("auth.last-name-placeholder")}
          autoComplete="family-name"
          value={form.lastName}
          onChange={(e) => set("lastName", e.target.value)}
          error={errors.lastName}
        />
        <Field
          ref={(el) => {
            refs.current.firstName = el;
          }}
          label={t("auth.first-name")}
          placeholder={t("auth.first-name-placeholder")}
          autoComplete="given-name"
          value={form.firstName}
          onChange={(e) => set("firstName", e.target.value)}
          error={errors.firstName}
        />
        <Field
          ref={(el) => {
            refs.current.patronymic = el;
          }}
          label={t("auth.patronymic")}
          optionalText={t("auth.optional")}
          placeholder={t("auth.patronymic-placeholder")}
          autoComplete="additional-name"
          value={form.patronymic}
          onChange={(e) => set("patronymic", e.target.value)}
          error={errors.patronymic}
        />
        <Field
          ref={(el) => {
            refs.current.email = el;
          }}
          label={t("auth.email")}
          placeholder="name@example.com"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          error={
            errors.email ? (
              emailTaken ? (
                <>
                  {errors.email}{" "}
                  <Link to="/auth/login" className={styles.inlineLink}>
                    {t("auth.login-submit")}
                  </Link>
                </>
              ) : (
                errors.email
              )
            ) : undefined
          }
        />
        <PasswordField
          ref={(el) => {
            refs.current.password = el;
          }}
          label={t("auth.password")}
          placeholder={t("auth.password-placeholder")}
          autoComplete="new-password"
          showLabel={t("auth.password-show")}
          hideLabel={t("auth.password-hide")}
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          onBlur={() => form.password && setPasswordTouched(true)}
          error={errors.password}
          rules={rules}
          rulesTouched={passwordTouched}
          rulesLabel={t("auth.rules-label")}
        />

        <div className={styles.consentWrap}>
          <label className={styles.consent}>
            <input
              ref={(el) => {
                refs.current.consent = el;
              }}
              type="checkbox"
              checked={form.consent}
              onChange={(e) => set("consent", e.target.checked)}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? "consent-error" : undefined}
            />
            <span>
              {t("auth.consent-before")}{" "}
              <a href="/about/offer" target="_blank" rel="noopener noreferrer" className={styles.inlineLink}>
                {t("auth.consent-link")}
              </a>{" "}
              {t("auth.consent-after")}
            </span>
          </label>
          {errors.consent ? (
            <span id="consent-error" className={styles.consentError}>
              {errors.consent}
            </span>
          ) : null}
        </div>

        <Button type="submit" size="lg" fullWidth disabled={stage === "loading"}>
          {t("auth.register-submit")}
        </Button>
      </form>

      <p className={styles.switch}>
        {t("auth.register-has-account")}{" "}
        <Link to="/auth/login" className={styles.switchLink}>
          {t("auth.login-submit")}
        </Link>
      </p>

      <Modal
        open={Boolean(modal)}
        onClose={() => (stage === "done" ? goToCabinet() : setStage("form"))}
        onAfterClose={() => {
          const key = focusAfter.current;
          focusAfter.current = null;
          if (key) refs.current[key]?.focus();
        }}
        tone={modal?.tone}
        title={modal?.title ?? ""}
        closeLabel={t("check.close")}
        dismissible={stage !== "loading"}
        autoCloseMs={stage === "done" ? 4000 : undefined}
        autoCloseText={(n) => `${t("auth.redirect-in")} ${n} с`}
        actions={
          stage === "failed" ? (
            <>
              <Button size="sm" onClick={send}>
                {t("auth.retry")}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setStage("form")}>
                {t("auth.back-to-form")}
              </Button>
            </>
          ) : stage === "done" ? (
            <Button size="sm" onClick={goToCabinet}>
              {t("auth.to-cabinet")}
            </Button>
          ) : undefined
        }
      >
        <p>{modal?.text}</p>
      </Modal>
    </>
  );
}
