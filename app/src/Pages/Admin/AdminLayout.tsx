import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import styles from "./AdminLayout.module.scss";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.barInner}>
          <span className={styles.brand}>
            <span className={styles.brandMark}>WTS</span> Адмін
          </span>
          <Link className={styles.back} to="/">
            На сайт
          </Link>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
