import type { ReactNode } from "react";

import type { LinkRenderProps } from "../SiteHeader/SiteHeader";

import styles from "./SiteFooter.module.scss";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterSocial {
  label: string;
  href: string;
  icon: ReactNode;
}

export interface SiteFooterProps {
  logoHref?: string;
  logoMark?: string;
  logoWord?: string;
  tagline?: ReactNode;
  socials?: FooterSocial[];
  columns?: FooterColumn[];
  contactTitle?: string;
  contactText?: ReactNode;
  contactLabel?: string;
  contactHref?: string;
  contactIcon?: ReactNode;
  copyright?: string;
  legal?: FooterLink[];
  toTopLabel?: string;
  toTopIcon?: ReactNode;
  onToTop?: () => void;
  note?: ReactNode;
  renderLink?: (props: LinkRenderProps) => ReactNode;
}

export function SiteFooter({
  logoHref = "/",
  logoMark = "WTS",
  logoWord = "School",
  tagline,
  socials = [],
  columns = [],
  contactTitle,
  contactText,
  contactLabel,
  contactHref = "#",
  contactIcon,
  copyright = "© WTS School",
  legal = [],
  toTopLabel = "На початок",
  toTopIcon,
  onToTop,
  note,
  renderLink = ({ href, className, children, label }) => (
    <a href={href} className={className} aria-label={label}>
      {children}
    </a>
  ),
}: SiteFooterProps) {
  const scrollTop = () => {
    if (onToTop) {
      onToTop();
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          <div className={styles.brand}>
            {renderLink({
              href: logoHref,
              className: styles.logo,
              label: `${logoMark} ${logoWord} — головна`,
              children: (
                <>
                  <span className={styles.logoMark}>{logoMark}</span>
                  <span className={styles.logoWord}>{logoWord}</span>
                </>
              ),
            })}

            {tagline ? <p className={styles.tagline}>{tagline}</p> : null}

            {socials.length > 0 ? (
              <ul className={styles.socials}>
                {socials.map((s) => (
                  <li key={`${s.href}|${s.label}`}>
                    <a
                      className={styles.social}
                      href={s.href}
                      aria-label={s.label}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {s.icon}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className={styles.columnTitle}>{col.title}</h3>
              <ul className={styles.list}>
                {col.links.map((l) => (
                  <li key={`${l.href}|${l.label}`}>
                    {renderLink({ href: l.href, className: styles.link, children: l.label })}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {contactTitle ? (
            <div>
              <h3 className={styles.columnTitle}>{contactTitle}</h3>
              {contactText ? (
                <p className={styles.contactText}>{contactText}</p>
              ) : null}
              {contactLabel ? (
                renderLink({
                  href: contactHref,
                  className: styles.contactLink,
                  children: (
                    <>
                      {contactLabel}
                      {contactIcon}
                    </>
                  ),
                })
              ) : null}
            </div>
          ) : null}
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>{copyright}</p>

          {legal.length > 0 ? (
            <nav aria-label="Юридична інформація">
              <ul className={styles.legal}>
                {legal.map((l) => (
                  <li key={`${l.href}|${l.label}`}>
                    {renderLink({ href: l.href, className: styles.legalLink, children: l.label })}
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <button type="button" className={styles.toTop} onClick={scrollTop}>
            {toTopLabel}
            {toTopIcon}
          </button>
        </div>

        {note ? <p className={styles.note}>{note}</p> : null}
      </div>
    </footer>
  );
}

export default SiteFooter;
