import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

import { useTexts } from "../../../content/useText";
import { PROGRAMS } from "../../../data/programs";
import CourseCard from "../../../ui/CourseCard/CourseCard";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "../../../assets/icons";

import styles from "./Programs.module.scss";

const TRACK_INSET = 12;
const SETTLE_DELAY = 140;
const DRAG_THRESHOLD = 5;
const FLICK_DISTANCE = 60;
const TARGET_TIMEOUT = 1200;

interface View {
  index: number;
  perView: number;
  step: number;
}

interface Drag {
  pointerId: number;
  x: number;
  left: number;
  startIndex: number;
  moved: boolean;
}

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
  const [view, setView] = useState<View>({ index: 0, perView: 1, step: 0 });
  const viewRef = useRef(view);
  const targetRef = useRef<{ index: number; at: number } | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const total = PROGRAMS.length;

  const update = useCallback((next: View) => {
    viewRef.current = next;
    setView((prev) =>
      prev.index === next.index && prev.perView === next.perView && prev.step === next.step
        ? prev
        : next
    );
  }, []);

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
    update({ index, perView, step });
  }, [total, update]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let timer = 0;
    const settle = () => {
      window.clearTimeout(timer);
      if (dragRef.current?.moved) return;
      const target = targetRef.current;
      if (target) {
        const reached = Math.abs(track.scrollLeft - target.index * viewRef.current.step) < 2;
        if (!reached && performance.now() - target.at < TARGET_TIMEOUT) return;
      }
      targetRef.current = null;
      track.classList.remove(styles.dragging);
      measure();
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_DELAY);
    };
    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", settle);
    const observer = new ResizeObserver(() => {
      if (targetRef.current === null) measure();
    });
    observer.observe(track);
    return () => {
      window.clearTimeout(timer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", settle);
      observer.disconnect();
    };
  }, [measure]);

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const current = viewRef.current;
      if (!track || current.step <= 0) return;
      const target = Math.max(0, Math.min(index, total - current.perView));
      targetRef.current = { index: target, at: performance.now() };
      update({ ...current, index: target });
      const left = target * current.step;
      if (Math.abs(track.scrollLeft - left) < 1) {
        targetRef.current = null;
        track.classList.remove(styles.dragging);
        return;
      }
      track.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    [total, update]
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!track || event.pointerType !== "mouse" || event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      left: track.scrollLeft,
      startIndex: viewRef.current.index,
      moved: false,
    };

    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        drag.moved = true;
        track.classList.add(styles.dragging);
      }
      track.scrollLeft = drag.left - dx;
    };

    const onUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      dragRef.current = null;
      if (!drag.moved) return;

      const swallowClick = (click: MouseEvent) => {
        click.preventDefault();
        click.stopPropagation();
      };
      track.addEventListener("click", swallowClick, { capture: true });
      window.setTimeout(() => track.removeEventListener("click", swallowClick, { capture: true }), 0);

      const dx = e.clientX - drag.x;
      const { perView, step } = viewRef.current;
      const target =
        Math.abs(dx) >= FLICK_DISTANCE
          ? drag.startIndex + (dx < 0 ? perView : -perView)
          : Math.round(track.scrollLeft / step);
      goTo(target);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const from = view.index + 1;
  const to = Math.min(view.index + view.perView, total);
  const status =
    view.perView > 1
      ? fill(t("home.programs-status-many"), { from, to, total })
      : fill(t("home.programs-status-one"), { from, total });

  return (
    <section className={styles.section} aria-labelledby="home-programs-title">
      <div className={styles.heading}>
        <p className={styles.eyebrow}>{t("home.programs-eyebrow")}</p>
        <h2 id="home-programs-title" className={styles.title}>
          {t("home.programs-title")}
        </h2>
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
              onClick={() => goTo(view.index - view.perView)}
            >
              <ArrowLeftIcon />
            </button>
            <button
              type="button"
              className={styles.arrow}
              aria-label={t("home.programs-next")}
              disabled={view.index + view.perView >= total}
              onClick={() => goTo(view.index + view.perView)}
            >
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        <ul
          ref={trackRef}
          className={styles.track}
          onPointerDown={onPointerDown}
          onDragStart={(event) => event.preventDefault()}
        >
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
