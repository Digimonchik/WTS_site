import type { ReactNode } from "react";

import { useTexts } from "../../../content/useText";
import type { TextKey } from "../../../content/texts";
import { BriefcaseIcon, ChefHatIcon, ClipboardCheckIcon } from "../../../assets/icons";

import styles from "./Audience.module.scss";

type Tone = "blue" | "orange" | "green";

const ITEMS: Array<{ id: string; tone: Tone; icon: ReactNode; title: TextKey; text: TextKey }> = [
  { id: "owners", tone: "blue", icon: <BriefcaseIcon />, title: "home.audience-1-title", text: "home.audience-1-text" },
  { id: "staff", tone: "orange", icon: <ChefHatIcon />, title: "home.audience-2-title", text: "home.audience-2-text" },
  { id: "specialists", tone: "green", icon: <ClipboardCheckIcon />, title: "home.audience-3-title", text: "home.audience-3-text" },
];

export default function Audience() {
  const t = useTexts();

  return (
    <section className={styles.section} aria-labelledby="home-audience-title">
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>{t("home.audience-eyebrow")}</p>
          <h2 id="home-audience-title" className={styles.title}>
            {t("home.audience-title")}
          </h2>
        </header>

        <ul className={styles.list}>
          {ITEMS.map((item) => (
            <li key={item.id} className={styles.item}>
              <span className={`${styles.icon} ${styles[item.tone]}`} aria-hidden="true">
                {item.icon}
              </span>
              <h3 className={styles.itemTitle}>{t(item.title)}</h3>
              <p className={styles.itemText}>{t(item.text)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
