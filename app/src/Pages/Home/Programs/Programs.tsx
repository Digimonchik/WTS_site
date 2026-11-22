import { useCallback, useEffect, useRef, useState } from "react";

import { useTexts } from "../../../content/useText";
import { PROGRAMS } from "../../../data/programs";
import CourseCard from "../../../ui/CourseCard/CourseCard";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "../../../assets/icons";

import styles from "./Programs.module.scss";

const TRACK_INSET = 12;

const fill = (template: string, values: Record<string, number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Programs() {
  const t = useTexts();
  const trackRef = useRef<HTMLUListElement>(null);
  const [view, setView] = useState({ index: 0, perView: 1, step: 0 });
  const total = PROGRAMS.length;

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return;
    const first = track.children[0] as HTMLElement;
    const second = track.children[1] as HTMLElement | undefined;
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    if (step <= 0) return;
    const gap = step - first.offsetWidth;
    const perView = Math.max(1, Math.round((track.clientWidth - TRACK_INSET + gap) / step));
    const index = Math.min(Math.round(track.scrollLeft / step), Math.max(0, total - perView));
    setView((prev) =>
      prev.index === index && prev.perView === perView && prev.step === step
        ? prev
        : { index, perView, step }
    );
  }, [total]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [measure]);

  const scroll = (direction: -1 | 1) => {
    trackRef.current?.scrollBy({
      left: direction * view.perView * view.step,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const from = view.index + 1;
  const to = Math.min(view.index + view.perView, total);
  const status =
    view.perView > 1
      ? fill(t("home.programs-status-many"), { from, to, total })
      : fill(t("home.programs-status-one"), { from, total });

  return (
    <section className={styles.section} aria-labelledby="home-programs-title">
      <div className={styles.head}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>{t("home.programs-eyebrow")}</p>
          <h2 id="home-programs-title" className={styles.title}>
            {t("home.programs-title")}
          </h2>
        </div>
        <p className={styles.lead}>{t("home.programs-lead")}</p>
      </div>

      <div
        className={styles.region}
        role="region"
        aria-roledescription="карусель"
        aria-label={t("home.programs-label")}
      >
        <div className={styles.controls}>
          <p className={styles.status} aria-live="polite">
            {status}
          </p>
          <div className={styles.arrows}>
            <button
              type="button"
              className={styles.arrow}
              aria-label={t("home.programs-prev")}
              disabled={view.index <= 0}
              onClick={() => scroll(-1)}
            >
              <ArrowLeftIcon />
            </button>
            <button
              type="button"
              className={styles.arrow}
              aria-label={t("home.programs-next")}
              disabled={view.index + view.perView >= total}
              onClick={() => scroll(1)}
            >
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        <ul ref={trackRef} className={styles.track}>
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
      </div>

      <p className={styles.note}>{t("home.programs-note")}</p>
    </section>
  );
}
