import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import styles from "./TextPage.module.scss";

export interface Crumb {
  label: string;
  href?: string;
}

export interface TextPageProps {
  title: string;
  eyebrow?: string;
  lead?: ReactNode;
  breadcrumbs?: Crumb[];
  breadcrumbsLabel?: string;
  children: ReactNode;
  after?: ReactNode;
}

export default function TextPage({
  title,
  eyebrow,
  lead,
  breadcrumbs = [],
  breadcrumbsLabel = "Ви тут",
  children,
  after,
}: TextPageProps) {
  return (
    <div className={styles.page}>
      <article className={styles.article}>
        <header className={styles.header}>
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
        </header>

        <div className={styles.prose}>{children}</div>
      </article>

      {after}
    </div>
  );
}
