import { useTexts } from "../../content/useText";
import { PROGRAMS } from "../../data/programs";
import Photo from "../../ui/Photo/Photo";
import CourseCard from "../../ui/CourseCard/CourseCard";
import { ArrowUpRightIcon } from "../../assets/icons";
import FinalCta from "../Home/FinalCta/FinalCta";

import cuisines560 from "../../assets/images/programs/world-cuisines-560.webp";
import cuisines800 from "../../assets/images/programs/world-cuisines-800.webp";
import cuisines1280 from "../../assets/images/programs/world-cuisines-1280.webp";

import styles from "../Courses/CoursesPage.module.scss";

export default function ProgramsPage() {
  const t = useTexts();

  return (
    <div className={styles.page}>
      <section className={styles.intro} aria-labelledby="programs-title">
        <div className={styles.introText}>
          <p className={styles.eyebrow}>{t("programs.eyebrow")}</p>
          <h1 id="programs-title" className={styles.title}>
            {t("programs.title")}
          </h1>
          <p className={styles.lead}>{t("programs.lead")}</p>
        </div>
        <div className={styles.introMedia}>
          <Photo
            className={styles.introImage}
            src={cuisines560}
            mobileSrcSet={`${cuisines560} 560w, ${cuisines800} 800w`}
            srcSet={`${cuisines560} 560w, ${cuisines800} 800w, ${cuisines1280} 1280w`}
            sizes="(min-width: 1400px) 960px, (min-width: 1024px) 69vw, 100vw"
            width={1280}
            height={1024}
          />
        </div>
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
