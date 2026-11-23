import { useState } from "react";
import { useSelector } from "react-redux";

import { useTexts } from "../../content/useText";
import type { RootState } from "../../store/ReduxStore";
import type { TestDone } from "../../store/ReduxStore/authSlice";
import Button from "../../ui/Button/Button";
import { downloadCertificatePdf } from "../CreatePDF/downloadCertificate";
import { CabinetSection, EmptyState } from "./CabinetLayout";

import styles from "./Cabinet.module.scss";

const formatDate = (iso?: string) =>
  iso
    ? new Date(iso)
        .toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })
        .replace(/\s*р\.$/, "")
    : "";

function CertificateCard({ item }: { item: TestDone }) {
  const t = useTexts();
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  const download = async () => {
    if (state === "loading") return;
    setState("loading");
    try {
      await downloadCertificatePdf(item.bearer ?? "", item.testName ?? "");
      setState("idle");
    } catch {
      setState("error");
    }
  };

  const date = formatDate(item.issuedAt);

  return (
    <article className={`${styles.card} ${styles.certificate}`}>
      <p className={styles.badge}>
        <span aria-hidden="true">✓ </span>
        {t("cabinet.certificate-status")}
      </p>
      <h2 className={styles.certificateTitle}>{item.testName}</h2>
      <dl className={styles.facts}>
        <div className={`${styles.item} ${styles.itemWide}`}>
          <dt className={styles.term}>{t("cabinet.certificate-bearer")}</dt>
          <dd className={styles.value}>{item.bearer}</dd>
        </div>
        {date ? (
          <div className={styles.item}>
            <dt className={styles.term}>{t("cabinet.certificate-date")}</dt>
            <dd className={styles.value}>{date}</dd>
          </div>
        ) : null}
      </dl>
      <div className={styles.certificateActions}>
        <Button variant="secondary" size="sm" onClick={download} disabled={state === "loading"}>
          {state === "loading" ? t("cabinet.certificate-downloading") : t("cabinet.certificate-download")}
        </Button>
        {state === "error" ? (
          <p role="alert" className={styles.inlineError}>
            {t("cabinet.certificate-download-error")}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export default function CertificatesSection() {
  const t = useTexts();
  const testsDone = useSelector((state: RootState) => state.auth.testsDone);

  return (
    <CabinetSection title={t("cabinet.tab-certificates")} lead={t("cabinet.certificates-lead")}>
      {testsDone.length ? (
        <div className={styles.list}>
          {testsDone.map((item, index) => (
            <CertificateCard key={`${item.testName}-${item.issuedAt ?? index}`} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState title={t("cabinet.certificates-empty-title")} text={t("cabinet.certificates-empty-text")} />
      )}
    </CabinetSection>
  );
}
