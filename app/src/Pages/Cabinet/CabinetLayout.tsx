import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import type { ReactNode } from "react";

import { useTexts } from "../../content/useText";
import type { AppDispatch, RootState } from "../../store/ReduxStore";
import { logout } from "../../store/ReduxStore/authSlice";
import PageLoader from "../../ui/PageLoader/PageLoader";

import styles from "./Cabinet.module.scss";

const initials = (first?: string, last?: string) =>
  [first, last]
    .map((part) => part?.trim().charAt(0) ?? "")
    .join("")
    .toUpperCase();

export default function CabinetLayout() {
  const t = useTexts();
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const { isAuth, checked, userInfo, role } = useSelector((state: RootState) => state.auth);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    const offset = active.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    nav.scrollLeft += offset - (nav.clientWidth - active.offsetWidth) / 2;
  }, [location.pathname, isAuth]);

  if (!isAuth) {
    if (!checked && localStorage.getItem("token")) return <PageLoader label={t("general.loading")} />;
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
  }

  const fullName = [userInfo.firstName, userInfo.lastName].filter(Boolean).join(" ");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch(logout());
  };

  const tabs = [
    { to: "/cabinet", label: t("cabinet.tab-profile"), end: true },
    { to: "/cabinet/courses", label: t("cabinet.tab-courses") },
    { to: "/cabinet/certificates", label: t("cabinet.tab-certificates") },
  ];

  const accountLinks = (
    <>
      {role === "admin" ? (
        <Link to="/admin/certificates" className={styles.asideLink}>
          {t("cabinet.admin")}
        </Link>
      ) : null}
      <button type="button" className={styles.asideLink} onClick={handleLogout}>
        {t("cabinet.logout")}
      </button>
    </>
  );

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <aside className={styles.aside}>
          <div className={styles.user}>
            <span className={styles.avatar} aria-hidden="true">
              {initials(userInfo.firstName, userInfo.lastName)}
            </span>
            <span className={styles.userText}>
              <strong className={styles.userName}>{fullName}</strong>
              <span className={styles.userRole}>{t("cabinet.subtitle")}</span>
            </span>
          </div>

          <nav ref={navRef} className={styles.nav} aria-label={t("cabinet.nav-label")}>
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) => (isActive ? `${styles.tab} ${styles.tabActive}` : styles.tab)}
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.asideFooter}>{accountLinks}</div>
        </aside>

        <div className={styles.main}>
          <Outlet />
          <div className={styles.mobileFooter}>{accountLinks}</div>
        </div>
      </div>
    </div>
  );
}

export function CabinetSection({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const t = useTexts();
  return (
    <section className={styles.section}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>{t("cabinet.eyebrow")}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lead}>{lead}</p>
      </header>
      {children}
    </section>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className={`${styles.card} ${styles.empty}`}>
      <h2 className={styles.emptyTitle}>{title}</h2>
      <p className={styles.emptyText}>{text}</p>
    </div>
  );
}
