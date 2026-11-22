import { useEffect, useRef, useState } from "react";

import { useTexts } from "../../content/useText";
import type { TextKey } from "../../content/texts";
import TextPage from "../../layouts/TextPage/TextPage";
import { CheckIcon, CopyIcon } from "../../assets/icons";

import styles from "./Legal.module.scss";

const ROWS: Array<{ id: string; label: TextKey; value: TextKey; group?: boolean }> = [
  { id: "code", label: "payment.code-label", value: "payment.code" },
  { id: "iban", label: "payment.iban-label", value: "payment.iban", group: true },
  { id: "bank", label: "payment.bank-label", value: "payment.bank" },
];

const groupByFour = (value: string) => value.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");

export default function PaymentPage() {
  const t = useTexts();
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };

  return (
    <TextPage
      eyebrow={t("legal.eyebrow")}
      title={t("legal.payment-title")}
      lead={t("payment.lead")}
      breadcrumbsLabel={t("library.breadcrumbs-label")}
      breadcrumbs={[{ label: t("legal.about-crumb"), href: "/about" }, { label: t("legal.payment-title") }]}
    >
      <dl className={styles.requisites}>
        {ROWS.map((row) => {
          const raw = t(row.value);
          const shown = row.group ? groupByFour(raw) : raw;
          const copyValue = row.group ? raw.replace(/\s+/g, "") : raw;
          const isCopied = copied === row.id;
          return (
            <div key={row.id} className={styles.requisite}>
              <dt className={styles.requisiteLabel}>{t(row.label)}</dt>
              <dd className={styles.requisiteValue}>
                <span className={styles.requisiteText}>{shown}</span>
                <button
                  type="button"
                  className={styles.copy}
                  onClick={() => copy(row.id, copyValue)}
                  aria-label={`${t("payment.copy")}: ${t(row.label)}`}
                >
                  <span className={styles.copyIcon} aria-hidden="true">
                    {isCopied ? <CheckIcon /> : <CopyIcon />}
                  </span>
                  <span className={styles.copyText}>{isCopied ? t("payment.copied") : t("payment.copy")}</span>
                </button>
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="visually-hidden" aria-live="polite">
        {copied ? t("payment.copied") : ""}
      </p>
      <p className={styles.note}>{t("payment.note")}</p>
    </TextPage>
  );
}
