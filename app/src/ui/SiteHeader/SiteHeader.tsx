import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

import { buttonClassName, buttonIconClassName } from "../Button/Button";
import { LogoText, logoClassName, logoLabel } from "../Logo/Logo";

import styles from "./SiteHeader.module.scss";

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface LinkRenderProps {
  href: string;
  className: string;
  children: ReactNode;
  current?: boolean;
  label?: string;
  onClick?: () => void;
}

export interface SiteHeaderProps {
  logoHref?: string;
  logoMark?: string;
  logoWord?: string;
  nav?: NavItem[];
  accountHref?: string;
  accountLabel?: string;
  accountIcon?: ReactNode;
  accountActive?: boolean;
  ctaHref?: string;
  ctaLabel?: string;
  ctaIcon?: ReactNode;
  menuLabel?: string;
  menuCloseLabel?: string;
  menuIcon?: ReactNode;
  closeIcon?: ReactNode;
  renderLink?: (props: LinkRenderProps) => ReactNode;
}

const cx = (...parts: Array<string | false | undefined>) =>
  parts.filter(Boolean).join(" ");

const defaultLink = ({ href, className, children, current, label, onClick }: LinkRenderProps) => (
  <a
    href={href}
    className={className}
    aria-current={current ? "page" : undefined}
    aria-label={label}
    onClick={onClick}
  >
    {children}
  </a>
);

export function SiteHeader({
  logoHref = "/",
  logoMark = "WTS",
  logoWord = "School",
  nav = [],
  accountHref,
  accountLabel = "Особистий кабінет",
  accountIcon,
  accountActive = false,
  ctaHref,
  ctaLabel = "Обрати курс",
  ctaIcon,
  menuLabel = "Меню",
  menuCloseLabel = "Закрити меню",
  menuIcon,
  closeIcon,
  renderLink = defaultLink,
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const cta = ctaHref
    ? (className: string, onClick?: () => void) =>
        renderLink({
          href: ctaHref,
          className,
          onClick,
          children: (
            <>
              {ctaLabel}
              {ctaIcon ? (
                <span className={buttonIconClassName} aria-hidden="true">
                  {ctaIcon}
                </span>
              ) : null}
            </>
          ),
        })
    : null;

  return (
    <header ref={headerRef} className={styles.header}>
      <div className={styles.inner}>
        {renderLink({
          href: logoHref,
          className: logoClassName,
          label: logoLabel(logoMark, logoWord),
          onClick: close,
          children: <LogoText mark={logoMark} word={logoWord} />,
        })}

        {nav.length > 0 ? (
          <nav className={styles.nav} aria-label="Головна навігація">
            <ul className={styles.navList}>
              {nav.map((item) => (
                <li key={`${item.href}|${item.label}`}>
                  {renderLink({
                    href: item.href,
                    className: cx(styles.navLink, item.active && styles.active),
                    current: item.active,
                    children: item.label,
                  })}
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <div className={styles.actions}>
          {accountHref && accountIcon ? (
            <span className={styles.wideOnly}>
              {renderLink({
                href: accountHref,
                className: cx(styles.iconButton, accountActive && styles.active),
                current: accountActive,
                label: accountLabel,
                children: accountIcon,
              })}
            </span>
          ) : null}

          {cta ? (
            <span className={styles.wideOnly}>
              {cta(buttonClassName({ variant: "cta", size: "sm" }))}
            </span>
          ) : null}

          {menuIcon && nav.length > 0 ? (
            <button
              type="button"
              className={cx(styles.iconButton, styles.burger)}
              aria-label={open ? menuCloseLabel : menuLabel}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
            >
              {open && closeIcon ? closeIcon : menuIcon}
            </button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div id={panelId} className={styles.panel}>
          <ul className={styles.panelList}>
            {nav.map((item) => (
              <li key={`${item.href}|${item.label}`}>
                {renderLink({
                  href: item.href,
                  className: cx(styles.panelLink, item.active && styles.active),
                  current: item.active,
                  onClick: close,
                  children: item.label,
                })}
              </li>
            ))}
            {accountHref ? (
              <li className={styles.narrowOnly}>
                {renderLink({
                  href: accountHref,
                  className: cx(styles.panelLink, accountActive && styles.active),
                  current: accountActive,
                  onClick: close,
                  children: (
                    <>
                      {accountIcon ? (
                        <span className={styles.panelIcon} aria-hidden="true">
                          {accountIcon}
                        </span>
                      ) : null}
                      {accountLabel}
                    </>
                  ),
                })}
              </li>
            ) : null}
          </ul>
          {cta ? (
            <div className={styles.narrowOnly}>
              {cta(buttonClassName({ variant: "cta", size: "md", fullWidth: true }), close)}
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

export default SiteHeader;
