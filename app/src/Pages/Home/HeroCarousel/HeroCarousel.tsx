import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { Link } from "react-router-dom";

import { useTexts } from "../../../content/useText";
import type { TextKey } from "../../../content/texts";
import { buttonClassName, buttonIconClassName } from "../../../ui/Button/Button";
import { ArrowLeftIcon, ArrowRightIcon, PauseIcon, PlayIcon } from "../../../assets/icons";

import desk1024 from "../../../assets/images/home/hero-desk-1024.webp";
import desk1536 from "../../../assets/images/home/hero-desk-1536.webp";
import deskMobile448 from "../../../assets/images/home/hero-desk-mobile-448.webp";
import deskMobile896 from "../../../assets/images/home/hero-desk-mobile-896.webp";
import culinary1024 from "../../../assets/images/home/hero-culinary-1024.webp";
import culinary1536 from "../../../assets/images/home/hero-culinary-1536.webp";
import culinaryMobile448 from "../../../assets/images/home/hero-culinary-mobile-448.webp";
import culinaryMobile896 from "../../../assets/images/home/hero-culinary-mobile-896.webp";
import service1024 from "../../../assets/images/home/hero-service-1024.webp";
import service1536 from "../../../assets/images/home/hero-service-1536.webp";
import serviceMobile448 from "../../../assets/images/home/hero-service-mobile-448.webp";
import serviceMobile896 from "../../../assets/images/home/hero-service-mobile-896.webp";

import styles from "./HeroCarousel.module.scss";

type SlideLayout = "full" | "side";

interface Slide {
  id: string;
  layout: SlideLayout;
  href: string;
  image: { src: string; srcSet: string; width: number; height: number; mobile: string };
  eyebrow: TextKey;
  title: TextKey;
  text: TextKey;
  cta: TextKey;
}

const SIZES: Record<SlideLayout, string> = {
  full: "(min-width: 1400px) 1400px, 100vw",
  side: "(min-width: 1400px) 1008px, (min-width: 1024px) 72vw, 100vw",
};

const SLIDES: Slide[] = [
  {
    id: "courses",
    layout: "full",
    href: "/courses",
    image: {
      src: desk1536,
      srcSet: `${desk1024} 1024w, ${desk1536} 1536w`,
      width: 1536,
      height: 864,
      mobile: `${deskMobile448} 448w, ${deskMobile896} 896w`,
    },
    eyebrow: "home.hero-1-eyebrow",
    title: "home.hero-1-title",
    text: "home.hero-1-text",
    cta: "home.hero-1-cta",
  },
  {
    id: "culinary",
    layout: "side",
    href: "/courses",
    image: {
      src: culinary1536,
      srcSet: `${culinary1024} 1024w, ${culinary1536} 1536w`,
      width: 1536,
      height: 1024,
      mobile: `${culinaryMobile448} 448w, ${culinaryMobile896} 896w`,
    },
    eyebrow: "home.hero-2-eyebrow",
    title: "home.hero-2-title",
    text: "home.hero-2-text",
    cta: "home.hero-2-cta",
  },
  {
    id: "service",
    layout: "side",
    href: "/programs",
    image: {
      src: service1536,
      srcSet: `${service1024} 1024w, ${service1536} 1536w`,
      width: 1536,
      height: 1024,
      mobile: `${serviceMobile448} 448w, ${serviceMobile896} 896w`,
    },
    eyebrow: "home.hero-3-eyebrow",
    title: "home.hero-3-title",
    text: "home.hero-3-text",
    cta: "home.hero-3-cta",
  },
];

const SWIPE_THRESHOLD = 50;

const AUTOPLAY_MS = 7000;

const OTHER_SLIDES_DELAY_MS = 1500;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const pad = (n: number) => String(n).padStart(2, "0");

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export default function HeroCarousel() {
  const t = useTexts();
  const [active, setActive] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const count = SLIDES.length;
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  const [othersReady, setOthersReady] = useState(false);
  const running = playing && !hovered && !focused && !hidden;

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => setOthersReady(true), OTHER_SLIDES_DELAY_MS);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [running, active, count]);

  const go = (index: number) => setActive((index + count) % count);
  const prev = () => go(active - 1);
  const next = () => go(active + 1);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    swipeStart.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next();
    else prev();
  };

  return (
    <section
      className={styles.hero}
      aria-roledescription="карусель"
      aria-label={t("home.hero-label")}
      onKeyDown={onKeyDown}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        className={styles.track}
        style={{ "--hero-index": active } as CSSProperties}
        aria-live={running ? "off" : "polite"}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        {SLIDES.map((slide, index) => {
          const isActive = index === active;
          const Title = index === 0 ? "h1" : "h2";
          return (
            <div
              key={slide.id}
              className={cx(styles.slide, styles[slide.layout])}
              role="group"
              aria-roledescription="слайд"
              aria-label={`${index + 1} із ${count}`}
              aria-hidden={!isActive}
              inert={!isActive}
            >
              <div className={styles.media}>
                {index === 0 || isActive || othersReady ? (
                  <picture>
                    <source media="(max-width: 1023.98px)" srcSet={slide.image.mobile} sizes="100vw" />
                    <img
                      className={styles.image}
                      src={slide.image.src}
                      srcSet={slide.image.srcSet}
                      sizes={SIZES[slide.layout]}
                      width={slide.image.width}
                      height={slide.image.height}
                      alt=""
                      decoding="async"
                      fetchPriority={index === 0 ? "high" : "low"}
                    />
                  </picture>
                ) : null}
              </div>

              <div className={styles.content}>
                <p className={styles.eyebrow}>{t(slide.eyebrow)}</p>
                <Title className={styles.title}>{t(slide.title)}</Title>
                <p className={styles.text}>{t(slide.text)}</p>
                <Link
                  to={slide.href}
                  className={cx(buttonClassName({ variant: "cta" }), styles.cta)}
                >
                  {t(slide.cta)}
                  <span className={buttonIconClassName} aria-hidden="true">
                    <ArrowRightIcon />
                  </span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.controls}>
        <div className={styles.dots}>
          {SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={styles.dotButton}
              aria-label={`Банер ${index + 1}: ${t(slide.eyebrow)}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => go(index)}
            >
              <span className={styles.dot} />
            </button>
          ))}
        </div>

        <div className={styles.nav}>
          <button
            type="button"
            className={styles.arrow}
            aria-label={playing ? t("home.hero-pause") : t("home.hero-play")}
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <span className={styles.counter} aria-hidden="true">
            {pad(active + 1)} / {pad(count)}
          </span>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t("home.hero-prev")}
            onClick={prev}
          >
            <ArrowLeftIcon />
          </button>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t("home.hero-next")}
            onClick={next}
          >
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </section>
  );
}
