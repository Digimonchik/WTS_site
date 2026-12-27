import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import Photo from "../../ui/Photo/Photo";
import styles from "./TextPage.module.scss";

export interface Crumb {
  label: string;
  href?: string;
}

export interface TocItem {
  id: string;
  label: string;
}

export interface TextPageProps {
  title: string;
  eyebrow?: string;
  lead?: ReactNode;
  breadcrumbs?: Crumb[];
  breadcrumbsLabel?: string;
  actions?: ReactNode;
  children: ReactNode;
  after?: ReactNode;
  toc?: TocItem[];
  tocLabel?: string;
  image?: { src: string; srcSet: string; mobileSrcSet: string };
}

export default function TextPage({
  title,
  eyebrow,
  lead,
  breadcrumbs = [],
  breadcrumbsLabel = "Ви тут",
  actions,
  children,
  after,
  toc,
  tocLabel = "Зміст",
  image,
}: TextPageProps) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!toc?.length || typeof IntersectionObserver === "undefined") return;
    const targets = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc]);

  return (
    <div className={styles.page}>
      <article className={styles.article}>
        <header className={image ? `${styles.header} ${styles.withImage}` : styles.header}>
          <div className={styles.headerText}>
            {breadcrumbs.length > 0 ? (
              <nav aria-label={breadcrumbsLabel}>
                <ol className={styles.crumbs}>
                  {breadcrumbs.map((crumb, index) => {
                    const last = index === breadcrumbs.length - 1;
                    return (
                      <li key={`${crumb.label}-${index}`} className={styles.crumb}>
                        {crumb.href && !last ? (
                          <Link to={crumb.href} className={styles.crumbLink}>
                            {crumb.label}
                          </Link>
                        ) : (
                          <span aria-current={last ? "page" : undefined}>{crumb.label}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            ) : null}
            {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
            <h1 className={styles.title}>{title}</h1>
            {lead ? <p className={styles.lead}>{lead}</p> : null}
            {actions ? <div className={styles.actions}>{actions}</div> : null}
          </div>
          {image ? (
            <Photo
              className={styles.headerImage}
              src={image.src}
              mobileSrcSet={image.mobileSrcSet}
              srcSet={image.srcSet}
              sizes="(min-width: 1024px) 480px, 100vw"
              width={1120}
              height={896}
            />
          ) : null}
        </header>

        {toc?.length ? (
          <div className={styles.withToc}>
            <nav className={styles.toc} aria-label={tocLabel}>
              <p className={styles.tocTitle}>{tocLabel}</p>
              <ol className={styles.tocList}>
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={active === item.id ? `${styles.tocLink} ${styles.tocActive}` : styles.tocLink}
                      aria-current={active === item.id ? "location" : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className={styles.prose}>{children}</div>
          </div>
        ) : (
          <div className={styles.prose}>{children}</div>
        )}
      </article>

      {after}
    </div>
  );
}
