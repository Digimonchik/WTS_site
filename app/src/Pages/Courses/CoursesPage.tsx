import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useTexts } from "../../content/useText";
import { CoursesService } from "../../services/CoursesService";
import type { PublicCourse } from "../../services/CoursesService";
import { courseIcon } from "../../data/courseIcons";
import Photo from "../../ui/Photo/Photo";
import CourseCard from "../../ui/CourseCard/CourseCard";
import { buttonClassName } from "../../ui/Button/Button";
import PageLoader from "../../ui/PageLoader/PageLoader";
import { ArrowRightIcon } from "../../assets/icons";

import kitchen560 from "../../assets/images/courses/training-kitchen-560.webp";
import kitchen800 from "../../assets/images/courses/training-kitchen-800.webp";
import kitchen1280 from "../../assets/images/courses/training-kitchen-1280.webp";

import styles from "./CoursesPage.module.scss";

type State = { status: "loading" } | { status: "error" } | { status: "ready"; items: PublicCourse[] };

export default function CoursesPage() {
  const t = useTexts();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let alive = true;
    CoursesService.list()
      .then((items) => alive && setState({ status: "ready", items }))
      .catch(() => alive && setState({ status: "error" }));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className={styles.page}>
      <section className={styles.intro} aria-labelledby="courses-title">
        <div className={styles.introText}>
          <p className={styles.eyebrow}>{t("courses.eyebrow")}</p>
          <h1 id="courses-title" className={styles.title}>
            {t("courses.title")}
          </h1>
          <p className={styles.lead}>{t("courses.lead")}</p>
        </div>
        <div className={styles.introMedia}>
          <Photo
            className={styles.introImage}
            src={kitchen560}
            mobileSrcSet={`${kitchen560} 560w, ${kitchen800} 800w`}
            srcSet={`${kitchen560} 560w, ${kitchen800} 800w, ${kitchen1280} 1280w`}
            sizes="(min-width: 1400px) 960px, (min-width: 1024px) 69vw, 100vw"
            width={1280}
            height={1024}
          />
        </div>
      </section>

      <section className={styles.catalog} aria-label={t("courses.list-label")}>
        {state.status === "loading" ? <PageLoader label={t("general.loading")} /> : null}

        {state.status === "error" ? (
          <div className={styles.message} role="alert">
            <p className={styles.messageTitle}>{t("courses.error-title")}</p>
            <p className={styles.messageText}>{t("courses.error-text")}</p>
          </div>
        ) : null}

        {state.status === "ready" && state.items.length === 0 ? (
          <div className={styles.message}>
            <p className={styles.messageTitle}>{t("courses.empty-title")}</p>
            <p className={styles.messageText}>{t("courses.empty-text")}</p>
            <div className={styles.messageActions}>
              <Link to="/programs" className={buttonClassName({ variant: "secondary" })}>
                {t("courses.empty-programs")}
              </Link>
              <Link to="/about/legal-info" className={buttonClassName({ variant: "ghost" })}>
                {t("courses.empty-contacts")}
              </Link>
            </div>
          </div>
        ) : null}

        {state.status === "ready" && state.items.length > 0 ? (
          <ul className={styles.grid}>
            {state.items.map((course) => {
              const meta = [course.schedule, course.format, course.price].filter(Boolean);
              return (
                <li key={course.id} className={styles.item}>
                  <CourseCard
                    level={course.tone}
                    eyebrow={course.kind}
                    category={course.category}
                    title={course.title}
                    icon={courseIcon(course.icon)}
                    details={
                      course.description || meta.length > 0 ? (
                        <>
                          {course.description ? <p className={styles.description}>{course.description}</p> : null}
                          {meta.length > 0 ? <p className={styles.meta}>{meta.join(" · ")}</p> : null}
                        </>
                      ) : undefined
                    }
                    actionLabel={t("course.card-action")}
                    actionIcon={<ArrowRightIcon />}
                    actionTo={`/courses/${course.id}`}
                  />
                </li>
              );
            })}
          </ul>
        ) : null}

      </section>
    </div>
  );
}
