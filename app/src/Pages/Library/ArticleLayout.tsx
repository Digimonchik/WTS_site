import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { useTexts } from "../../content/useText";
import { ARTICLES } from "../../data/library";
import { ArrowRightIcon } from "../../assets/icons";
import TextPage from "../../layouts/TextPage/TextPage";

import styles from "./ArticleLayout.module.scss";
import cardStyles from "./LibraryPage.module.scss";

const pad = (n: number) => String(n).padStart(2, "0");

export interface ArticleLayoutProps {
  id: string;
  title: string;
  lead: string;
  children: ReactNode;
}

export default function ArticleLayout({ id, title, lead, children }: ArticleLayoutProps) {
  const t = useTexts();
  const index = ARTICLES.findIndex((article) => article.id === id);
  const others = ARTICLES.filter((article) => article.id !== id);

  return (
    <TextPage
      title={title}
      lead={lead}
      image={ARTICLES[index]?.image}
      eyebrow={index >= 0 ? `${t("library.article-label")} ${pad(index + 1)}` : undefined}
      breadcrumbsLabel={t("library.breadcrumbs-label")}
      breadcrumbs={[
        { label: t("library.title"), href: "/articles" },
        { label: title },
      ]}
      after={
        others.length > 0 ? (
          <section className={styles.more} aria-labelledby="article-more-title">
            <div className={styles.moreHead}>
              <h2 id="article-more-title" className={styles.moreTitle}>
                {t("library.more-title")}
              </h2>
              <Link to="/articles" className={styles.moreAll}>
                {t("library.more-all")}
                <span className={styles.moreAllIcon} aria-hidden="true">
                  <ArrowRightIcon />
                </span>
              </Link>
            </div>
            <ul className={styles.moreList}>
              {others.map((article) => (
                <li key={article.id} className={cardStyles.cardItem}>
                  <Link to={article.href} className={`${cardStyles.card} ${cardStyles[article.tone]}`}>
                    <span className={cardStyles.cardMeta}>
                      {t("library.article-label")} {pad(ARTICLES.indexOf(article) + 1)}
                    </span>
                    <h3 className={cardStyles.cardTitle}>{article.title}</h3>
                    <span className={cardStyles.cardAction}>
                      {t("library.article-action")}
                      <span className={cardStyles.cardActionIcon} aria-hidden="true">
                        <ArrowRightIcon />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      }
    >
      {children}
    </TextPage>
  );
}
