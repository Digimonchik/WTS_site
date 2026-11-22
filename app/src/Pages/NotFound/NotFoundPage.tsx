import { Link } from "react-router-dom";

import { useTexts } from "../../content/useText";
import { buttonClassName } from "../../ui/Button/Button";

import styles from "./NotFoundPage.module.scss";

export default function NotFoundPage() {
  const t = useTexts();

  return (
    <section className={styles.page} aria-labelledby="not-found-title">
      <p className={styles.code}>{t("not-found.code")}</p>
      <h1 id="not-found-title" className={styles.title}>
        {t("not-found.title")}
      </h1>
      <p className={styles.text}>{t("not-found.text")}</p>
      <div className={styles.actions}>
        <Link to="/" className={buttonClassName({ variant: "primary" })}>
          {t("not-found.home")}
        </Link>
        <Link to="/courses" className={buttonClassName({ variant: "secondary" })}>
          {t("not-found.courses")}
        </Link>
      </div>
    </section>
  );
}
