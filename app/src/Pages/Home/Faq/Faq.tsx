import { useTexts } from "../../../content/useText";
import type { TextKey } from "../../../content/texts";

import styles from "./Faq.module.scss";

const ITEMS: Array<{ question: TextKey; answer: TextKey }> = [
  { question: "home.faq-1-question", answer: "home.faq-1-answer" },
  { question: "home.faq-2-question", answer: "home.faq-2-answer" },
  { question: "home.faq-3-question", answer: "home.faq-3-answer" },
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
      </div>

      <div className={styles.list}>
        {ITEMS.map((item) => (
          <details key={item.question} className={styles.item} open>
            <summary className={styles.question}>
              <span>{t(item.question)}</span>
              <span className={styles.marker} aria-hidden="true" />
            </summary>
            <p className={styles.answer}>{t(item.answer)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
