import Button from "../../ui/Button/Button";
import Field from "../../ui/Field/Field";
import CourseCard from "../../ui/CourseCard/CourseCard";
import SiteHeader from "../../ui/SiteHeader/SiteHeader";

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

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M6 14 14 6M7.5 6H14v6.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="10" cy="6.5" r="3.2" />
    <path d="M3.8 17c0-3.2 2.8-5.2 6.2-5.2s6.2 2 6.2 5.2" strokeLinecap="round" />
  </svg>
);

const MenuIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
  </svg>
);

const NAV = [
  { label: "Курси", href: "#", active: true },
  { label: "Матеріали", href: "#" },
  { label: "Сертифікати", href: "#" },
  { label: "Про школу", href: "#" },
];

const CARDS = [
  { level: "one" as const, category: "Обладнання", title: "Особливості експлуатації і технічного сервісу технологічного обладнання харчових виробництв" },
  { level: "two" as const, category: "Кухні світу", title: "Особливості кухонь народів світу" },
  { level: "three" as const, category: "Сервіс", title: "Організація виробництва, сервісу та обслуговування в закладах ресторанного господарства" },
];

const SPACE = [4, 8, 16, 24, 32, 48, 64];
const RADIUS = [8, 10, 12, 20, 28];

export default function UiKitPage() {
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
          <h2 className={styles.sectionTitle}>Шапка сайту</h2>
          <div className={styles.frame}>
            <SiteHeader
              nav={NAV}
              accountIcon={<UserIcon />}
              menuIcon={<MenuIcon />}
              ctaIcon={<ArrowIcon />}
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
                actionLabel="Переглянути програму"
                actionIcon={<ArrowIcon />}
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
