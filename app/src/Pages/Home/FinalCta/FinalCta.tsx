import { Link } from "react-router-dom";

import { useTexts } from "../../../content/useText";
import { buttonClassName, buttonIconClassName } from "../../../ui/Button/Button";
import { ArrowUpRightIcon } from "../../../assets/icons";

import styles from "./FinalCta.module.scss";

export default function FinalCta() {
  const t = useTexts();

  return (
    <section className={styles.section} aria-labelledby="home-cta-title">
      <div className={styles.heading}>
        <p className={styles.eyebrow}>{t("home.cta-eyebrow")}</p>
        <h2 id="home-cta-title" className={styles.title}>
          {t("home.cta-title")}
        </h2>
      </div>
      <Link to="/courses" className={`${buttonClassName({ variant: "cta" })} ${styles.button}`}>
        {t("home.cta-button")}
        <span className={buttonIconClassName} aria-hidden="true">
          <ArrowUpRightIcon />
        </span>
      </Link>
    </section>
  );
}
