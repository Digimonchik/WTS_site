import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { useTexts } from "../../content/useText";
import { CertificatesService, statusOf } from "../../services/CertificatesService";
import type { PublicCertificate } from "../../services/CertificatesService";
import Field from "../../ui/Field/Field";
import Button from "../../ui/Button/Button";
import Modal from "../../ui/Modal/Modal";
import { CheckIcon } from "../../assets/icons";

import styles from "./CertificateCheckPage.module.scss";

type Notice = "loading" | "found" | "not-found" | "busy" | "failed" | null;

const AUTO_CLOSE_MS = 4000;
const PATTERN = /^\s*([A-Za-zА-Яа-яІіЇїЄєҐґ]{1,4})\s*(?:№|N[oо]?\.?)?\s*(\d{4,})\s*$/u;

export function parseCertificate(value: string): { seria: string; number: string } | null {
  const match = value.match(PATTERN);
  if (!match) return null;
  return { seria: match[1].toUpperCase(), number: match[2] };
}

const secondsWord = (n: number) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "секунду";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "секунди";
  return "секунд";
};

export default function CertificateCheckPage() {
  const t = useTexts();
  const [value, setValue] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [result, setResult] = useState<PublicCertificate | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (notice === "loading") return;
    const parsed = parseCertificate(value);
    if (!parsed) {
      setFieldError(t("check.field-error"));
      inputRef.current?.focus();
      return;
    }
    setFieldError(null);
    setResult(null);
    setNotice("loading");
    try {
      const found = await CertificatesService.check(parsed.seria, parsed.number);
      if (found) {
        setResult(found);
        setNotice("found");
      } else {
        setNotice("not-found");
      }
    } catch (error) {
      setNotice(statusOf(error) === 429 ? "busy" : "failed");
    }
  };

  const lastNotice = useRef<Notice>(null);

  const closeNotice = () => {
    lastNotice.current = notice;
    setNotice(null);
  };

  const restoreFocus = () => {
    if (lastNotice.current === "found") resultRef.current?.focus();
    else inputRef.current?.focus();
  };

  const autoText = (n: number) => `${t("check.auto-close")} ${n} ${secondsWord(n)}`;

  const modal = (() => {
    switch (notice) {
      case "loading":
        return { tone: "loading" as const, title: t("check.loading-title"), text: t("check.loading-text"), auto: false };
      case "found":
        return { tone: "success" as const, title: t("check.found-title"), text: t("check.found-text"), auto: true };
      case "not-found":
        return { tone: "error" as const, title: t("check.not-found-title"), text: t("check.not-found-text"), auto: true };
      case "busy":
        return { tone: "error" as const, title: t("check.busy-title"), text: t("check.busy-text"), auto: false };
      case "failed":
        return { tone: "error" as const, title: t("check.failed-title"), text: t("check.failed-text"), auto: false };
      default:
        return null;
    }
  })();

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>{t("check.eyebrow")}</p>
          <h1 className={styles.title}>{t("check.title")}</h1>
          <p className={styles.lead}>{t("check.lead")}</p>
        </header>

        <section className={styles.card} aria-label={t("check.form-label")}>
          <form className={styles.form} onSubmit={submit} noValidate>
            <div className={styles.field}>
              <Field
                ref={inputRef}
                label={t("check.field-label")}
                placeholder={t("check.field-placeholder")}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  if (fieldError) setFieldError(null);
                }}
                error={fieldError ?? undefined}
                hint={fieldError ? undefined : t("check.field-hint")}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                name="certificate"
              />
            </div>
            <Button type="submit" className={styles.submit} disabled={notice === "loading"} aria-busy={notice === "loading"}>
              {t("check.submit")}
            </Button>
          </form>
        </section>

        {result ? (
          <section className={`${styles.card} ${styles.result}`} aria-labelledby="certificate-bearer">
            <div className={styles.resultTop}>
              <span className={styles.badge}>
                <span className={styles.badgeIcon} aria-hidden="true">
                  <CheckIcon />
                </span>
                {t("check.found-badge")}
              </span>
              <span className={styles.number}>
                {result.seria} № {result.number}
              </span>
            </div>

            <div className={styles.recipient}>
              <p className={styles.caption}>{t("check.recipient")}</p>
              <h2 id="certificate-bearer" className={styles.bearer} ref={resultRef} tabIndex={-1}>
                {result.bearer}
              </h2>
            </div>

            <dl className={styles.details}>
              <div className={styles.detailWide}>
                <dt>{t("check.course")}</dt>
                <dd className={styles.course}>{result.name}</dd>
              </div>
              <div>
                <dt>{t("check.date")}</dt>
                <dd>{result.date}</dd>
              </div>
              {result.description ? (
                <div className={styles.detailDescription}>
                  <dt>{t("check.description")}</dt>
                  <dd>{result.description}</dd>
                </div>
              ) : null}
            </dl>
          </section>
        ) : null}
      </div>

      <Modal
        open={Boolean(modal)}
        onClose={closeNotice}
        onAfterClose={restoreFocus}
        tone={modal?.tone}
        title={modal?.title ?? ""}
        closeLabel={t("check.close")}
        dismissible={notice !== "loading"}
        autoCloseMs={modal?.auto ? AUTO_CLOSE_MS : undefined}
        autoCloseText={autoText}
        actions={
          notice === "busy" || notice === "failed" ? (
            <Button variant="secondary" size="sm" onClick={closeNotice}>
              {t("check.ok")}
            </Button>
          ) : undefined
        }
      >
        {modal ? <p>{modal.text}</p> : null}
      </Modal>
    </div>
  );
}
