import type { ReactNode } from "react";

import { useTexts } from "../../../content/useText";
import type { TextKey } from "../../../content/texts";
import { FACEBOOK_URL, INSTAGRAM_URL } from "../../../data/socials";
import { ArrowUpRightIcon, FacebookIcon, InstagramIcon } from "../../../assets/icons";

import phone450 from "../../../assets/images/home/socials-phone-450.webp";
import phone900 from "../../../assets/images/home/socials-phone-900.webp";

import styles from "./Socials.module.scss";

const LINKS: Array<{ id: string; href: string; icon: ReactNode; title: TextKey; caption: TextKey }> = [
  {
    id: "instagram",
    href: INSTAGRAM_URL,
    icon: <InstagramIcon />,
    title: "home.social-instagram",
    caption: "home.social-instagram-caption",
  },
  {
    id: "facebook",
    href: FACEBOOK_URL,
    icon: <FacebookIcon />,
    title: "home.social-facebook",
    caption: "home.social-facebook-caption",
  },
];

export default function Socials() {
  const t = useTexts();

  return (
    <section className={styles.section} aria-labelledby="home-social-title">
      <div className={styles.inner}>
        <div className={styles.content}>
          <h2 id="home-social-title" className={styles.title}>
            {t("home.social-title")}
          </h2>
          <p className={styles.text}>{t("home.social-text")}</p>
          <ul className={styles.links}>
            {LINKS.map((link) => (
              <li key={link.id}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  <span className={styles.linkIcon} aria-hidden="true">
                    {link.icon}
                  </span>
                  <span className={styles.linkBody}>
                    <span className={styles.linkTitle}>{t(link.title)}</span>
                    <span className={styles.linkCaption}>{t(link.caption)}</span>
                  </span>
                  <span className="visually-hidden">{t("home.materials-new-tab")}</span>
                  <span className={styles.linkArrow} aria-hidden="true">
                    <ArrowUpRightIcon />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <img
          className={styles.image}
          src={phone450}
          srcSet={`${phone450} 450w, ${phone900} 900w`}
          sizes="(min-width: 768px) 450px, 100vw"
          width={900}
          height={720}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  );
}
