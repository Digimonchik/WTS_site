import { Link } from "react-router-dom";

import { useTexts } from "../../content/useText";
import { ARTICLES, DOCUMENTS } from "../../data/library";
import Photo from "../../ui/Photo/Photo";
import { ArrowRightIcon, ArrowUpRightIcon } from "../../assets/icons";
import FinalCta from "../Home/FinalCta/FinalCta";

import styles from "./LibraryPage.module.scss";

const pad = (n: number) => String(n).padStart(2, "0");

export default function LibraryPage() {
  const t = useTexts();

  return (
    <div className={styles.page}>
      <section className={styles.intro} aria-labelledby="library-title">
        <p className={styles.eyebrow}>{t("library.eyebrow")}</p>
        <h1 id="library-title" className={styles.title}>
          {t("library.title")}
        </h1>
        <p className={styles.lead}>{t("library.lead")}</p>
        <nav className={styles.jump} aria-label={t("library.jump-label")}>
          <a href="#library-articles" className={styles.chip}>
            {t("library.articles-title")}
            <span className={styles.chipCount}>{ARTICLES.length}</span>
          </a>
          <a href="#library-documents" className={styles.chip}>
            {t("library.documents-title")}
            <span className={styles.chipCount}>{DOCUMENTS.length}</span>
          </a>
        </nav>
      </section>

      <section id="library-articles" className={styles.articles} aria-labelledby="library-articles-title">
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>{t("library.articles-eyebrow")}</p>
          <h2 id="library-articles-title" className={styles.sectionTitle}>
            {t("library.articles-title")}
          </h2>
        </div>

        <ul className={styles.cards}>
          {ARTICLES.map((article, index) => (
            <li key={article.id} className={styles.cardItem}>
              <Link to={article.href} className={`${styles.card} ${styles[article.tone]}`}>
                <Photo
                  className={styles.cardImage}
                  src={article.image.src}
                  mobileSrcSet={article.image.mobileSrcSet}
                  srcSet={article.image.srcSet}
                  sizes="(min-width: 1024px) 430px, (min-width: 768px) 50vw, 100vw"
                  width={1120}
                  height={896}
                  loading="lazy"
                />
                <span className={styles.cardMeta}>
                  {t("library.article-label")} {pad(index + 1)}
                </span>
                <h3 className={styles.cardTitle}>{article.title}</h3>
                <p className={styles.cardText}>{article.description}</p>
                <span className={styles.cardAction}>
                  {t("library.article-action")}
                  <span className={styles.cardActionIcon} aria-hidden="true">
                    <ArrowRightIcon />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="library-documents" className={styles.documents} aria-labelledby="library-documents-title">
        <div className={styles.documentsInner}>
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>{t("library.documents-eyebrow")}</p>
            <h2 id="library-documents-title" className={styles.sectionTitle}>
              {t("library.documents-title")}
            </h2>
            <p className={styles.sectionLead}>{t("library.documents-lead")}</p>
          </div>

          <ul className={styles.docList}>
            {DOCUMENTS.map((doc) => (
              <li key={doc.id}>
                <a href={doc.href} target="_blank" rel="noopener noreferrer" className={styles.doc}>
                  <span className={styles.docBody}>
                    <span className={styles.docTitle}>{doc.title}</span>
                    <span className={styles.docMeta}>{doc.meta}</span>
                  </span>
                  <span className="visually-hidden">{t("home.materials-new-tab")}</span>
                  <span className={styles.docIcon} aria-hidden="true">
                    <ArrowUpRightIcon />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
