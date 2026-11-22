import { useTexts } from "../../../content/useText";
import type { TextKey } from "../../../content/texts";

import styles from "./Steps.module.scss";

const STEPS: Array<{ title: TextKey; text: TextKey }> = [
  { title: "home.steps-1-title", text: "home.steps-1-text" },
  { title: "home.steps-2-title", text: "home.steps-2-text" },
  { title: "home.steps-3-title", text: "home.steps-3-text" },
];

export default function Steps() {
  const t = useTexts();

  return (
    <section className={styles.section} aria-labelledby="home-steps-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={styles.eyebrow}>{t("home.steps-eyebrow")}</p>
          <h2 id="home-steps-title" className={styles.title}>
            {t("home.steps-title")}
          </h2>
        </div>

        <ol className={styles.list}>
          {STEPS.map((step, index) => (
            <li key={step.title} className={styles.item}>
              <span className={styles.number} aria-hidden="true">
                {index + 1}.
              </span>
              <h3 className={styles.itemTitle}>{t(step.title)}</h3>
              <p className={styles.itemText}>{t(step.text)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
