import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useTexts } from "../../content/useText";
import type { AppDispatch } from "../../store/ReduxStore";
import { login } from "../../store/ReduxStore/authSlice";
import type { AuthError } from "../../store/ReduxStore/authSlice";
import Field from "../../ui/Field/Field";
import PasswordField from "../../ui/PasswordField/PasswordField";
import Button from "../../ui/Button/Button";
import Modal from "../../ui/Modal/Modal";
import { useAuthFlow } from "./AuthLayout";

import styles from "./Auth.module.scss";

type Notice = { title: string; text: string } | null;

export default function LoginPage() {
  const t = useTexts();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { setBusy } = useAuthFlow();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const identifierRef = useRef<HTMLInputElement>(null);
  const focusAfter = useRef<"identifier" | "password">("identifier");

  const from = (location.state as { from?: string } | null)?.from;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!identifier.trim()) next.identifier = t("auth.login-identifier-required");
    if (!password) next.password = t("auth.password-required");
    setErrors(next);
    if (next.identifier) return identifierRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();

    setBusy(true);
    setLoading(true);
    const result = await dispatch(login({ login: identifier.trim(), password }));
    setLoading(false);

    if (login.fulfilled.match(result)) {
      navigate(from && from.startsWith("/") ? from : "/cabinet", { replace: true });
      return;
    }
    setBusy(false);
    const error = result.payload as AuthError | undefined;
    if (error?.status === 401) {
      setErrors({ password: t("auth.login-invalid") });
      focusAfter.current = "password";
    } else if (error?.status === 429) {
      focusAfter.current = "identifier";
      setNotice({ title: t("auth.too-many-title"), text: t("auth.too-many-text") });
    } else {
      focusAfter.current = "identifier";
      setNotice({ title: t("auth.login-failed-title"), text: t("auth.server-error-text") });
    }
  };

  return (
    <>
      <header className={styles.head}>
        <h1 className={styles.title}>{t("auth.login-title")}</h1>
        <p className={styles.lead}>{t("auth.login-lead")}</p>
      </header>

      <form className={styles.form} onSubmit={submit} noValidate>
        <Field
          ref={identifierRef}
          label={t("auth.login-identifier")}
          placeholder="name@example.com"
          autoComplete="username"
          inputMode="email"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            setErrors((prev) => ({ ...prev, identifier: undefined }));
          }}
          error={errors.identifier}
        />
        <PasswordField
          ref={passwordRef}
          label={t("auth.password")}
          placeholder={t("auth.password-placeholder")}
          autoComplete="current-password"
          showLabel={t("auth.password-show")}
          hideLabel={t("auth.password-hide")}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={errors.password}
        />
        <Button type="submit" size="lg" fullWidth disabled={loading}>
          {t("auth.login-submit")}
        </Button>
      </form>

      <p className={styles.switch}>
        {t("auth.login-no-account")}{" "}
        <Link to="/auth/registration" className={styles.switchLink}>
          {t("auth.register-submit")}
        </Link>
      </p>

      <Modal
        open={loading || Boolean(notice)}
        onClose={() => setNotice(null)}
        tone={loading ? "loading" : "error"}
        dismissible={!loading}
        title={loading ? t("auth.login-loading-title") : notice?.title ?? ""}
        closeLabel={t("check.close")}
        onAfterClose={() => (focusAfter.current === "password" ? passwordRef : identifierRef).current?.focus()}
        actions={
          notice ? (
            <Button variant="secondary" size="sm" onClick={() => setNotice(null)}>
              {t("check.ok")}
            </Button>
          ) : undefined
        }
      >
        <p>{loading ? t("auth.loading-text") : notice?.text}</p>
      </Modal>
    </>
  );
}
