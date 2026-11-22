import { Suspense } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "../store/ReduxStore";
import { useTexts } from "../content/useText";
import SiteHeader from "../ui/SiteHeader/SiteHeader";
import type { LinkRenderProps } from "../ui/SiteHeader/SiteHeader";
import SiteFooter from "../ui/SiteFooter/SiteFooter";
import PageLoader from "../ui/PageLoader/PageLoader";
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  CloseIcon,
  FacebookIcon,
  InstagramIcon,
  MenuIcon,
  UserIcon,
} from "../assets/icons";

import styles from "./SiteLayout.module.scss";

const INSTAGRAM_URL = "https://www.instagram.com/wts_school/";
const FACEBOOK_URL =
  "https://www.facebook.com/people/%D0%A1%D0%B5%D0%BC%D1%96%D0%BD%D0%B0%D1%80-%D1%82%D1%80%D0%B5%D0%BD%D1%96%D0%BD%D0%B3-%D1%88%D0%BA%D0%BE%D0%BB%D0%B0-WTS/100064810217621/";

const routerLink = ({ href, className, children, current, label, onClick }: LinkRenderProps) => (
  <Link
    to={href}
    className={className}
    aria-current={current ? "page" : undefined}
    aria-label={label}
    onClick={onClick}
  >
    {children}
  </Link>
);

export default function SiteLayout() {
  const t = useTexts();
  const { pathname } = useLocation();
  const isAuth = useSelector((state: RootState) => state.auth.isAuth);

  const under = (...prefixes: string[]) =>
    prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const nav = [
    { label: t("header.nav-courses"), href: "/courses", active: under("/courses", "/course") },
    { label: t("header.nav-materials"), href: "/articles", active: under("/articles") },
    { label: t("header.nav-certificates"), href: "/sertificates", active: under("/sertificates") },
    { label: t("header.nav-about"), href: "/about", active: under("/about") },
  ];

  return (
    <div className={styles.shell}>
      <SiteHeader
        key={pathname}
        logoMark={t("header.logo-mark")}
        logoWord={t("header.logo-word")}
        nav={nav}
        accountHref={isAuth ? "/cabinet" : "/auth/login"}
        accountLabel={isAuth ? t("header.account") : t("header.login")}
        accountIcon={<UserIcon />}
        accountActive={under("/cabinet", "/auth")}
        ctaHref="/courses"
        ctaLabel={t("header.cta")}
        ctaIcon={<ArrowUpRightIcon />}
        menuLabel={t("header.menu")}
        menuCloseLabel={t("header.menu-close")}
        menuIcon={<MenuIcon />}
        closeIcon={<CloseIcon />}
        renderLink={routerLink}
      />

      <main className={styles.main}>
        <Suspense fallback={<PageLoader label={t("general.loading")} />}>
          <Outlet />
        </Suspense>
      </main>

      <SiteFooter
        logoMark={t("header.logo-mark")}
        logoWord={t("header.logo-word")}
        tagline={t("footer.tagline")}
        socials={[
          { label: t("footer.instagram"), href: INSTAGRAM_URL, icon: <InstagramIcon /> },
          { label: t("footer.facebook"), href: FACEBOOK_URL, icon: <FacebookIcon /> },
        ]}
        columns={[
          {
            title: t("footer.col-learning"),
            links: [
              { label: t("footer.link-choose"), href: "/courses" },
              { label: t("footer.link-programs"), href: "/programs" },
              { label: t("footer.link-materials"), href: "/articles" },
              { label: t("footer.link-cabinet"), href: isAuth ? "/cabinet" : "/auth/login" },
            ],
          },
          {
            title: t("footer.col-school"),
            links: [
              { label: t("footer.link-about"), href: "/about" },
              { label: t("footer.link-check"), href: "/sertificates" },
            ],
          },
        ]}
        contactTitle={t("footer.contact-title")}
        contactText={t("footer.contact-text")}
        contactLabel={t("footer.contact-link")}
        contactHref="/about/legal-info"
        contactIcon={<ArrowUpRightIcon />}
        copyright={t("footer.copyright")}
        legal={[
          { label: t("footer.legal-offer"), href: "/about/offer" },
          { label: t("footer.legal-payment"), href: "/about/payment" },
        ]}
        toTopLabel={t("footer.to-top")}
        toTopIcon={<ArrowUpIcon />}
        renderLink={routerLink}
      />
    </div>
  );
}
