import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { useTexts } from "../../content/useText";
import type { TextKey } from "../../content/texts";
import FinalCta from "../Home/FinalCta/FinalCta";
import {
  ArrowRightIcon,
  ChefHatIcon,
  ClipboardCheckIcon,
  CopyIcon,
  FileTextIcon,
  MailIcon,
  PeopleIcon,
} from "../../assets/icons";

import Photo from "../../ui/Photo/Photo";
import classroom560 from "../../assets/images/about/classroom-560.webp";
import classroom800 from "../../assets/images/about/classroom-800.webp";
import classroom1120 from "../../assets/images/about/classroom-1120.webp";

import styles from "./AboutPage.module.scss";

type Tone = "blue" | "orange" | "green";

const AREAS: Array<{ id: string; tone: Tone; icon: ReactNode; href: string; title: TextKey; text: TextKey; link: TextKey }> = [
  { id: "programs", tone: "blue", icon: <PeopleIcon />, href: "/courses", title: "about.area-1-title", text: "about.area-1-text", link: "about.area-1-link" },
  { id: "safety", tone: "orange", icon: <ChefHatIcon />, href: "/articles", title: "about.area-2-title", text: "about.area-2-text", link: "about.area-2-link" },
  { id: "certificates", tone: "green", icon: <ClipboardCheckIcon />, href: "/sertificates", title: "about.area-3-title", text: "about.area-3-text", link: "about.area-3-link" },
];

const DOCUMENTS: Array<{ id: string; icon: ReactNode; href: string; title: TextKey; text: TextKey }> = [
  { id: "info", icon: <MailIcon />, href: "/about/legal-info", title: "legal.info-title", text: "about.doc-info-text" },
  { id: "offer", icon: <FileTextIcon />, href: "/about/offer", title: "legal.offer-title", text: "about.doc-offer-text" },
  { id: "payment", icon: <CopyIcon />, href: "/about/payment", title: "legal.payment-title", text: "about.doc-payment-text" },
];

export default function AboutPage() {
  const t = useTexts();

  return (
    <div className={styles.page}>
      <section className={styles.intro} aria-labelledby="about-title">
        <div className={styles.introText}>
          <p className={styles.eyebrow}>{t("about.eyebrow")}</p>
          <h1 id="about-title" className={styles.title}>
            {t("about.title")}
          </h1>
          <p className={styles.lead}>{t("about.lead")}</p>
        </div>
        <Photo
          className={styles.introImage}
          src={classroom560}
          mobileSrcSet={`${classroom560} 560w, ${classroom800} 800w`}
          srcSet={`${classroom560} 560w, ${classroom800} 800w, ${classroom1120} 1120w`}
          sizes="(min-width: 1024px) 520px, 100vw"
          width={1120}
          height={896}
        />
      </section>

      <section className={styles.documents} aria-labelledby="about-docs-title">
        <div className={styles.docsHead}>
          <p className={styles.eyebrow}>{t("legal.eyebrow")}</p>
          <h2 id="about-docs-title" className={styles.sectionTitle}>
            {t("about.docs-title")}
          </h2>
        </div>
        <ul className={styles.docList}>
          {DOCUMENTS.map((doc) => (
            <li key={doc.id}>
              <Link to={doc.href} className={styles.doc}>
                <span className={styles.docIcon} aria-hidden="true">
                  {doc.icon}
                </span>
                <span className={styles.docBody}>
                  <span className={styles.docTitle}>{t(doc.title)}</span>
                  <span className={styles.docText}>{t(doc.text)}</span>
                </span>
                <span className={styles.docArrow} aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.areas} aria-labelledby="about-areas-title">
        <div className={styles.areasInner}>
          <h2 id="about-areas-title" className={styles.sectionTitle}>
            {t("about.areas-title")}
          </h2>
          <ul className={styles.areaList}>
            {AREAS.map((area) => (
              <li key={area.id} className={styles.area}>
                <span className={`${styles.areaIcon} ${styles[area.tone]}`} aria-hidden="true">
                  {area.icon}
                </span>
                <h3 className={styles.areaTitle}>{t(area.title)}</h3>
                <p className={styles.areaText}>{t(area.text)}</p>
                <Link to={area.href} className={styles.areaLink}>
                  {t(area.link)}
                  <span className={styles.areaLinkIcon} aria-hidden="true">
                    <ArrowRightIcon />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
