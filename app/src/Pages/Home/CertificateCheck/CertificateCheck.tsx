import { Link } from "react-router-dom";

import { useTexts } from "../../../content/useText";
import { buttonClassName } from "../../../ui/Button/Button";
import { CheckIcon } from "../../../assets/icons";

import certificates360 from "../../../assets/images/home/certificates-360.webp";
import certificates700 from "../../../assets/images/home/certificates-700.webp";
import landscape640 from "../../../assets/images/home/certificate-landscape-640.webp";
import landscape1280 from "../../../assets/images/home/certificate-landscape-1280.webp";

import styles from "./CertificateCheck.module.scss";

export default function CertificateCheck() {
  const t = useTexts();

  return (
    <section className={styles.section} aria-labelledby="home-check-title">
      <figure className={styles.figure}>
        <span className={styles.frame}>
          <picture>
            <source
              media="(min-width: 1024px)"
              srcSet={`${landscape640} 640w, ${landscape1280} 1280w`}
              sizes="600px"
              width={1280}
              height={905}
            />
            <img
              className={styles.image}
              src={certificates700}
              srcSet={`${certificates360} 360w, ${certificates700} 700w`}
              sizes="(min-width: 768px) 340px, 288px"
              width={700}
              height={700}
              alt={t("home.check-image-alt")}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <span className={styles.seal} aria-hidden="true">
            <CheckIcon />
          </span>
        </span>
        <figcaption className={styles.caption}>{t("home.check-caption")}</figcaption>
      </figure>

      <div className={styles.content}>
        <h2 id="home-check-title" className={styles.title}>
          {t("home.check-title")}
        </h2>
        <p className={styles.text}>{t("home.check-text")}</p>
        <Link to="/sertificates" className={`${buttonClassName({ variant: "primary" })} ${styles.cta}`}>
          {t("home.check-cta")}
        </Link>
      </div>
    </section>
  );
}
