import type { ReactNode } from "react";

import Button from "../Button/Button";
import styles from "./SiteHeader.module.scss";

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface SiteHeaderProps {
  logoHref?: string;
  logoMark?: string;
  logoWord?: string;
  nav?: NavItem[];
  accountLabel?: string;
  accountIcon?: ReactNode;
  onAccount?: () => void;
  ctaLabel?: string;
  ctaIcon?: ReactNode;
  onCta?: () => void;
  menuLabel?: string;
  menuIcon?: ReactNode;
  onMenu?: () => void;
  renderLink?: (item: NavItem, className: string) => ReactNode;
}

const cx = (...parts: Array<string | false | undefined>) =>
  parts.filter(Boolean).join(" ");

export function SiteHeader({
  logoHref = "/",
  logoMark = "WTS",
  logoWord = "School",
  nav = [],
  accountLabel = "Особистий кабінет",
  accountIcon,
  onAccount,
  ctaLabel = "Обрати курс",
  ctaIcon,
  onCta,
  menuLabel = "Меню",
  menuIcon,
  onMenu,
  renderLink,
}: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a className={styles.logo} href={logoHref}>
          <span className={styles.logoMark}>{logoMark}</span>
          <span className={styles.logoWord}>{logoWord}</span>
        </a>

        {nav.length > 0 ? (
          <nav className={styles.nav} aria-label="Головна навігація">
            <ul className={styles.navList}>
              {nav.map((item) => {
                const className = cx(styles.navLink, item.active && styles.active);
                return (
                  <li key={`${item.href}|${item.label}`}>
                    {renderLink ? (
                      renderLink(item, className)
                    ) : (
                      <a
                        className={className}
                        href={item.href}
                        aria-current={item.active ? "page" : undefined}
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        <div className={styles.actions}>
          {menuIcon ? (
            <button
              type="button"
              className={cx(styles.iconButton, styles.burger)}
              aria-label={menuLabel}
              onClick={onMenu}
            >
              {menuIcon}
            </button>
          ) : null}

          {accountIcon ? (
            <button
              type="button"
              className={styles.iconButton}
              aria-label={accountLabel}
              onClick={onAccount}
            >
              {accountIcon}
            </button>
          ) : null}

          <Button variant="cta" size="sm" endIcon={ctaIcon} onClick={onCta}>
            <span className={styles.ctaLabel}>{ctaLabel}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
