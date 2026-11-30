import { Link } from "react-router-dom";

import { useTexts } from "../../../content/useText";
import type { TextKey } from "../../../content/texts";

import faqKitchen440 from "../../../assets/images/home/faq-kitchen-440.webp";
import faqKitchen880 from "../../../assets/images/home/faq-kitchen-880.webp";

import styles from "./Faq.module.scss";

interface FaqItem {
  question: TextKey;
  answer: TextKey;
  link?: { href: string; label: TextKey };
}

const ITEMS: FaqItem[] = [
  { question: "home.faq-1-question", answer: "home.faq-1-answer" },
  { question: "home.faq-2-question", answer: "home.faq-2-answer" },
  { question: "home.faq-3-question", answer: "home.faq-3-answer" },
  {
    question: "home.faq-4-question",
    answer: "home.faq-4-answer",
    link: { href: "/sertificates", label: "home.faq-4-link" },
  },
];

export default function Faq() {
  const t = useTexts();

  return (
    <section className={styles.section} aria-labelledby="home-faq-title">
      <div className={styles.heading}>
        <p className={styles.eyebrow}>{t("home.faq-eyebrow")}</p>
        <h2 id="home-faq-title" className={styles.title}>
          {t("home.faq-title")}
        </h2>
        <img
          className={styles.image}
          src={faqKitchen440}
          srcSet={`${faqKitchen440} 440w, ${faqKitchen880} 880w`}
          sizes="440px"
          width={880}
          height={704}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className={styles.list}>
        {ITEMS.map((item) => (
          <details key={item.question} className={styles.item} open>
            <summary className={styles.question}>
              <span>{t(item.question)}</span>
              <span className={styles.marker} aria-hidden="true" />
            </summary>
            <p className={styles.answer}>
              {t(item.answer)}
              {item.link ? (
                <>
                  {" "}
                  <Link to={item.link.href} className={styles.link}>
                    {t(item.link.label)}
                  </Link>
                </>
              ) : null}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
