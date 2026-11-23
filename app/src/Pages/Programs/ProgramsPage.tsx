import { useTexts } from "../../content/useText";
import { PROGRAMS } from "../../data/programs";
import CourseCard from "../../ui/CourseCard/CourseCard";
import { ArrowUpRightIcon } from "../../assets/icons";
import FinalCta from "../Home/FinalCta/FinalCta";

import styles from "../Courses/CoursesPage.module.scss";

export default function ProgramsPage() {
  const t = useTexts();

  return (
    <div className={styles.page}>
      <section className={styles.intro} aria-labelledby="programs-title">
        <p className={styles.eyebrow}>{t("programs.eyebrow")}</p>
        <h1 id="programs-title" className={styles.title}>
          {t("programs.title")}
        </h1>
        <p className={styles.lead}>{t("programs.lead")}</p>
      </section>

      <section className={styles.catalog} aria-label={t("programs.list-label")}>
        <ul className={styles.grid}>
          {PROGRAMS.map((program) => (
            <li key={program.id} className={styles.item}>
              <CourseCard
                level={program.level}
                eyebrow={t("home.programs-card-eyebrow")}
                category={program.category}
                title={program.title}
                icon={program.icon}
                actionLabel={t("home.programs-card-action")}
                actionIcon={<ArrowUpRightIcon />}
                actionHref={program.pdf}
                actionNewTabLabel={t("home.programs-card-new-tab")}
              />
            </li>
          ))}
        </ul>
        <p className={styles.note}>{t("programs.note")}</p>
      </section>

      <FinalCta />
    </div>
  );
}
