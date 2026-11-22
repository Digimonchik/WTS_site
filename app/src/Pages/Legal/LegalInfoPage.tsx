import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { useTexts } from "../../content/useText";
import TextPage from "../../layouts/TextPage/TextPage";
import { FACEBOOK_URL, INSTAGRAM_URL } from "../../data/socials";
import { FacebookIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon } from "../../assets/icons";

import styles from "./Legal.module.scss";

const KVED = [
  { code: "85.32", title: "Професійно-технічна освіта" },
  { code: "85.59", title: "Інші види освіти, н. в. і. у." },
  { code: "70.22", title: "Консультування з питань комерційної діяльності й керування" },
  { code: "85.60", title: "Допоміжна діяльність у сфері освіти" },
];

const telHref = (phone: string) => `tel:+${phone.replace(/\D/g, "")}`;

export default function LegalInfoPage() {
  const t = useTexts();
  const phone = t("contacts.phone");
  const email = t("contacts.email");

  const contacts: Array<{ id: string; icon: ReactNode; label: string; value: string; href: string; external?: boolean }> = [
    { id: "phone", icon: <PhoneIcon />, label: t("contacts.phone-label"), value: phone, href: telHref(phone) },
    { id: "email", icon: <MailIcon />, label: t("contacts.email-label"), value: email, href: `mailto:${email}` },
    {
      id: "instagram",
      icon: <InstagramIcon />,
      label: t("home.social-instagram"),
      value: t("home.social-instagram-caption"),
      href: INSTAGRAM_URL,
      external: true,
    },
    {
      id: "facebook",
      icon: <FacebookIcon />,
      label: t("home.social-facebook"),
      value: t("home.social-facebook-caption"),
      href: FACEBOOK_URL,
      external: true,
    },
  ];

  return (
    <TextPage
      eyebrow={t("legal.eyebrow")}
      title={t("legal.info-title")}
      lead={t("legal.info-lead")}
      breadcrumbsLabel={t("library.breadcrumbs-label")}
      breadcrumbs={[{ label: t("legal.about-crumb"), href: "/about" }, { label: t("legal.info-title") }]}
    >
      <h2>{t("legal.contacts-title")}</h2>
      <ul className={styles.contacts}>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <a
              href={contact.href}
              className={styles.contact}
              {...(contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <span className={styles.contactIcon} aria-hidden="true">
                {contact.icon}
              </span>
              <span className={styles.contactBody}>
                <span className={styles.contactLabel}>{contact.label}</span>
                <span className={styles.contactValue}>{contact.value}</span>
              </span>
              {contact.external ? <span className="visually-hidden">{t("home.materials-new-tab")}</span> : null}
            </a>
          </li>
        ))}
      </ul>

      <h2>{t("legal.address-title")}</h2>
      <p className={styles.address}>
        <span className={styles.addressIcon} aria-hidden="true">
          <MapPinIcon />
        </span>
        <span>{t("contacts.address")}</span>
      </p>

      <h2>{t("legal.kved-title")}</h2>
      <ul className="clauses">
        {KVED.map((item) => (
          <li key={item.code}>
            <strong>{item.code}</strong> {item.title}
          </li>
        ))}
      </ul>

      <h2>{t("legal.payment-title")}</h2>
      <p>
        {t("legal.payment-hint")} <Link to="/about/payment">{t("legal.payment-link")}</Link>
      </p>
    </TextPage>
  );
}
