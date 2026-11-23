import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";

import { useTexts } from "../../../content/useText";
import { MATERIALS } from "../../../data/materials";
import { ArrowUpRightIcon } from "../../../assets/icons";
import Button from "../../../ui/Button/Button";

import styles from "./Materials.module.scss";

const LAYOUT = [
  { x: "13.5%", y: "36px", w: "320px", rot: "-2deg" },
  { x: "7.9%", y: "23px", w: "380px", rot: "2deg" },
  { x: "3.8%", y: "34px", w: "407px", rot: "-1.5deg" },
  { x: "10.1%", y: "23px", w: "360px", rot: "2deg" },
  { x: "3.6%", y: "36px", w: "409px", rot: "-2deg" },
  { x: "16.8%", y: "26px", w: "298px", rot: "2deg" },
  { x: "6%", y: "31px", w: "388px", rot: "-1.5deg" },
  { x: "12.1%", y: "25px", w: "338px", rot: "2deg" },
  { x: "8.1%", y: "34px", w: "370px", rot: "-2deg" },
];

const COLUMNS = 3;
const MOBILE_VISIBLE = 4;

type Stage = "static" | "waiting" | "falling";

export default function Materials() {
  const t = useTexts();
  const areaRef = useRef<HTMLUListElement>(null);
  const landed = useRef(0);
  const [stage, setStage] = useState<Stage>("static");
  const [expanded, setExpanded] = useState(false);
  const hiddenCount = Math.max(0, MATERIALS.length - MOBILE_VISIBLE);

  const showMore = () => {
    setExpanded(true);
    window.requestAnimationFrame(() => {
      const next = areaRef.current?.children[MOBILE_VISIBLE]?.querySelector("a");
      next?.focus();
    });
  };

  useEffect(() => {
    const area = areaRef.current;
    if (!area || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    if (area.getBoundingClientRect().top < window.innerHeight * 0.75) return;

    setStage("waiting");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStage("falling");
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.section} aria-labelledby="home-materials-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div className={styles.heading}>
            <p className={styles.eyebrow}>{t("home.materials-eyebrow")}</p>
            <h2 id="home-materials-title" className={styles.title}>
              {t("home.materials-title")}
            </h2>
          </div>
          <Link to="/articles" className={styles.all}>
            {t("home.materials-all")}
            <span className={styles.allIcon} aria-hidden="true">
              <ArrowUpRightIcon />
            </span>
          </Link>
        </div>

        <ul
          ref={areaRef}
          id="home-materials-list"
          className={[styles.area, stage !== "static" && styles[stage], expanded && styles.expanded]
            .filter(Boolean)
            .join(" ")}
          aria-label={t("home.materials-label")}
          onAnimationEnd={() => {
            landed.current += 1;
            if (landed.current >= MATERIALS.length) setStage("static");
          }}
        >
          {MATERIALS.map((item, index) => {
            const layout = LAYOUT[index % LAYOUT.length];
            const row = Math.floor(index / COLUMNS);
            const column = index % COLUMNS;
            const style = {
              "--x": layout.x,
              "--y": layout.y,
              "--w": layout.w,
              "--rot": layout.rot,
              "--delay": `${(row + column) * 110 + column * 40}ms`,
            } as CSSProperties;

            const content: ReactNode = (
              <>
                <span className={styles.cardText}>{item.title}</span>
                {item.external ? (
                  <span className="visually-hidden">{t("home.materials-new-tab")}</span>
                ) : null}
                <span className={styles.cardIcon} aria-hidden="true">
                  <ArrowUpRightIcon />
                </span>
              </>
            );

            const className = `${styles.card} ${styles[item.tone]}`;

            return (
              <li
                key={item.id}
                className={`${styles.item} ${index >= MOBILE_VISIBLE ? styles.extra : ""}`}
                style={style}
              >
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
                    {content}
                  </a>
                ) : (
                  <Link to={item.href} className={className}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        {hiddenCount > 0 && !expanded ? (
          <Button
            variant="secondary"
            fullWidth
            className={styles.more}
            aria-controls="home-materials-list"
            aria-expanded={false}
            onClick={showMore}
          >
            {t("home.materials-more")}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
