import Button from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import CourseCard from "../../ui/CourseCard/CourseCard";
import SiteHeader from "../../ui/SiteHeader/SiteHeader";
import SiteFooter from "../../ui/SiteFooter/SiteFooter";
import { useTexts } from "../../content/useText";
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  ChartIcon,
  ChefHatIcon,
  CutleryIcon,
  FacebookIcon,
  GearIcon,
  GlobeIcon,
  InstagramIcon,
  PeopleIcon,
  UserIcon,
} from "../../assets/icons";

import styles from "./UiKitPage.module.scss";

const BRAND = [
  { name: "Brand blue", hex: "#426A9A", role: "Навігація, основні дії", bg: "var(--brand-blue)", fg: "#fff" },
  { name: "Level 01", hex: "#769D2A", role: "Базовий рівень", bg: "var(--brand-green)", fg: "var(--neutral-800)" },
  { name: "Action / Level 02", hex: "#DB8518", role: "CTA на синьому, середній рівень", bg: "var(--brand-orange)", fg: "var(--neutral-800)" },
  { name: "Level 03", hex: "#844272", role: "Просунутий рівень", bg: "var(--brand-plum)", fg: "#fff" },
];

const NEUTRALS = [
  { name: "surface", hex: "#FFFFFF", bg: "var(--neutral-0)" },
  { name: "surface-muted", hex: "#F1F5F9", bg: "var(--neutral-50)" },
  { name: "border", hex: "#D7E0E8", bg: "var(--neutral-200)" },
  { name: "text", hex: "#405469", bg: "var(--neutral-700)" },
  { name: "heading", hex: "#333333", bg: "var(--neutral-800)" },
  { name: "text-strong", hex: "#172D43", bg: "var(--neutral-900)" },
];

const TYPE = [
  { label: "H1", size: "var(--text-h1)", leading: "var(--leading-h1)", meta: "48/52 · на мобільному 34/38" },
  { label: "H2", size: "var(--text-h2)", leading: "var(--leading-h2)", meta: "30/36 · на мобільному 26/32" },
  { label: "H3", size: "var(--text-h3)", leading: "var(--leading-h3)", meta: "20/28" },
  { label: "Текст", size: "var(--text-body)", leading: "var(--leading-body)", meta: "16/26" },
  { label: "Інтерфейс", size: "var(--text-ui)", leading: "var(--leading-ui)", meta: "14/20" },
];

const MenuIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
  </svg>
);

const CARDS = [
  { level: "one" as const, category: "Обладнання", icon: <GearIcon />, title: "Особливості експлуатації і технічного сервісу технологічного обладнання харчових виробництв" },
  { level: "two" as const, category: "Кухні світу", icon: <GlobeIcon />, title: "Особливості кухонь народів світу" },
  { level: "three" as const, category: "Сервіс", icon: <PeopleIcon />, title: "Організація виробництва, сервісу та обслуговування в закладах ресторанного господарства" },
  { level: "one" as const, category: "Кулінарія", icon: <ChefHatIcon />, title: "Технологія виробництва кулінарної продукції" },
  { level: "two" as const, category: "Ресторанна справа", icon: <CutleryIcon />, title: "Основи ресторанної справи" },
  { level: "three" as const, category: "Фінанси", icon: <ChartIcon />, title: "Фінансова діяльність суб’єктів господарювання" },
];

const ICONS = [
  { name: "gear", node: <GearIcon /> },
  { name: "globe", node: <GlobeIcon /> },
  { name: "people", node: <PeopleIcon /> },
  { name: "chef-hat", node: <ChefHatIcon /> },
  { name: "cutlery", node: <CutleryIcon /> },
  { name: "chart", node: <ChartIcon /> },
  { name: "user", node: <UserIcon /> },
  { name: "arrow-up-right", node: <ArrowUpRightIcon /> },
  { name: "arrow-up", node: <ArrowUpIcon /> },
  { name: "instagram", node: <InstagramIcon /> },
  { name: "facebook", node: <FacebookIcon /> },
];

const SPACE = [4, 8, 16, 24, 32, 48, 64];
const RADIUS = [8, 10, 12, 20, 28];

export default function UiKitPage() {
  const t = useTexts();

  const nav = [
    { label: t("header.nav-courses"), href: "#", active: true },
    { label: t("header.nav-materials"), href: "#" },
    { label: t("header.nav-certificates"), href: "#" },
    { label: t("header.nav-about"), href: "#" },
  ];

  const footerColumns = [
    {
      title: t("footer.col-learning"),
      links: [
        { label: t("footer.link-choose"), href: "#" },
        { label: t("footer.link-programs"), href: "#" },
        { label: t("footer.link-materials"), href: "#" },
        { label: t("footer.link-cabinet"), href: "#" },
      ],
    },
    {
      title: t("footer.col-school"),
      links: [
        { label: t("footer.link-about"), href: "#" },
        { label: t("footer.link-how"), href: "#" },
        { label: t("footer.link-check"), href: "#" },
        { label: t("footer.link-faq"), href: "#" },
      ],
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <header className="stack gap-8">
          <h1 className={styles.title}>Один візуальний голос.</h1>
          <p className={styles.lead}>Знання для дії.</p>
        </header>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Бренд</h2>
          <ul className={styles.swatches}>
            {BRAND.map((c) => (
              <li
                key={c.hex}
                className={styles.swatch}
                style={{ backgroundColor: c.bg, color: c.fg }}
              >
                <span className={styles.swatchName}>{c.name}</span>
                <span className={styles.swatchHex}>{c.hex}</span>
                <span className={styles.swatchRole}>{c.role}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Нейтральні</h2>
          <ul className={styles.swatches}>
            {NEUTRALS.map((c) => (
              <li
                key={c.name}
                className={styles.swatch}
                style={{
                  backgroundColor: c.bg,
                  color: c.name === "surface" || c.name === "surface-muted" || c.name === "border" ? "var(--neutral-800)" : "#fff",
                  border: "1px solid var(--color-border)",
                }}
              >
                <span className={styles.swatchName}>{c.name}</span>
                <span className={styles.swatchHex}>{c.hex}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Типографіка</h2>
          <p className={styles.note}>
            Одна гарнітура — Inter для заголовків, тексту, карток і кнопок.
            Накреслення: 400 — текст, 600 — кнопки, 700 — заголовки.
          </p>
          <div className="stack gap-16">
            {TYPE.map((t) => (
              <div key={t.label} className="stack gap-4">
                <span className={styles.typeMeta}>
                  {t.label} · {t.meta}
                </span>
                <p
                  className={styles.typeSample}
                  style={{ fontSize: t.size, lineHeight: t.leading }}
                >
                  Семінар-тренінг школа WTS
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Дії та стани</h2>
          <p className={styles.note}>
            Одна головна дія в блоці. Hover — затемнення; focus — контрастне
            кільце; disabled — текст і знижена непрозорість.
          </p>
          <div className={styles.row}>
            <Button>Обрати курс</Button>
            <Button variant="secondary">На головну</Button>
            <Button variant="cta" size="sm">
              Обрати курс
            </Button>
            <Button variant="ghost" size="sm">
              Курси
            </Button>
            <Button disabled>Обробляємо…</Button>
          </div>
          <div className={styles.row}>
            <Button fullWidth>На всю ширину</Button>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Іконки</h2>
          <p className={styles.note}>
            Лежать у src/assets/icons окремими файлами. Колір успадковується
            від тексту, тому одна іконка працює і на світлому, і на темному.
          </p>
          <ul className={styles.icons}>
            {ICONS.map((i) => (
              <li key={i.name} className={styles.iconCell}>
                <span className={styles.iconBox}>{i.node}</span>
                <code className={styles.iconName}>{i.name}</code>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Шапка сайту</h2>
          <div className={styles.frame}>
            <SiteHeader
              logoMark={t("header.logo-mark")}
              logoWord={t("header.logo-word")}
              nav={nav}
              accountLabel={t("header.account")}
              accountIcon={<UserIcon />}
              menuLabel={t("header.menu")}
              menuIcon={<MenuIcon />}
              ctaLabel={t("header.cta")}
              ctaIcon={<ArrowUpRightIcon />}
            />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Підвал сайту</h2>
          <div className={styles.frame}>
            <SiteFooter
              logoMark={t("header.logo-mark")}
              logoWord={t("header.logo-word")}
              tagline={t("footer.tagline")}
              socials={[
                { label: t("footer.instagram"), href: "#", icon: <InstagramIcon /> },
                { label: t("footer.facebook"), href: "#", icon: <FacebookIcon /> },
              ]}
              columns={footerColumns}
              contactTitle={t("footer.contact-title")}
              contactText={t("footer.contact-text")}
              contactLabel={t("footer.contact-link")}
              contactIcon={<ArrowUpRightIcon />}
              copyright={t("footer.copyright")}
              legal={[
                { label: t("footer.legal-offer"), href: "#" },
                { label: t("footer.legal-payment"), href: "#" },
              ]}
              toTopLabel={t("footer.to-top")}
              toTopIcon={<ArrowUpIcon />}
              note="Концепт редизайну. Зовнішні посилання відкривають чинний сайт або соцмережі у новій вкладці."
            />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Картка програми</h2>
          <p className={styles.note}>
            Колір шапки позначає рівень. Рівень завжди підписаний словами:
            колір не замінює текст.
          </p>
          <div className={styles.cards}>
            {CARDS.map((c) => (
              <CourseCard
                key={c.category}
                level={c.level}
                eyebrow="Підвищення кваліфікації"
                category={c.category}
                title={c.title}
                icon={c.icon}
                actionLabel="Переглянути програму"
                actionIcon={<ArrowUpRightIcon />}
              />
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Поля форм</h2>
          <p className={styles.note}>
            Помилки полів показуємо безпосередньо під полем. Колір не замінює
            текст: поруч завжди є пояснення.
          </p>
          <div className={styles.formGrid}>
            <Field label="Ім’я" placeholder="Ваше ім’я" />
            <Field
              label="Електронна пошта"
              defaultValue="olena@"
              error="Вкажіть коректну електронну пошту."
            />
            <Field
              label="Телефон"
              optionalText="(необов’язково)"
              placeholder="+380 67 123 45 67"
            />
            <Field label="Пароль" type="password" defaultValue="secret" disabled />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Кольори станів</h2>
          <div className={styles.statusCards}>
            <div className={`${styles.statusCard} ${styles.statusSuccess}`}>
              <span className={styles.statusTitle}>Зміни збережено</span>
              <span>Можна продовжувати навчання.</span>
            </div>
            <div className={`${styles.statusCard} ${styles.statusError}`}>
              <span className={styles.statusTitle}>Не вдалося створити акаунт</span>
              <span>Спробуйте ще раз. Введені дані збережено.</span>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Ритм та геометрія</h2>
          <p className={styles.note}>
            Крок відступів: 4 / 8 / 16 / 24 / 32 / 48 / 64. Кнопки і поля: 48 px.
            Контент: 1336 px із полями по 32 px.
          </p>
          <div className={styles.scale}>
            {SPACE.map((s) => (
              <div key={s} className={styles.scaleItem}>
                <span
                  className={styles.scaleBar}
                  style={{ width: `var(--space-${s})` }}
                />
                <span>{s}</span>
              </div>
            ))}
          </div>
          <div className={styles.row}>
            {RADIUS.map((r) => (
              <div
                key={r}
                className={styles.radiusBox}
                style={{ borderRadius: `var(--radius-${r})` }}
              >
                {r} px
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
