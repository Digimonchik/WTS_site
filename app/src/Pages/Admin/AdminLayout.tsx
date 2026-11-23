import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";

import styles from "./AdminLayout.module.scss";

const NAV = [
  { to: "/admin/certificates", label: "Сертифікати" },
  { to: "/admin/courses", label: "Курси" },
  { to: "/admin/content", label: "Тексти сайту" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.barInner}>
          <span className={styles.brand}>
            <span className={styles.brandMark}>WTS</span> Адмін
          </span>
          <nav className={styles.nav} aria-label="Розділи адмінки">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? `${styles.navLink} ${styles.navActive}` : styles.navLink
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Link className={styles.back} to="/">
            На сайт
          </Link>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
