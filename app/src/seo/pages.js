export const SITE_URL = "https://w-ts.com.ua";
export const SITE_NAME = "WTS School";

const og = (name) => `/og/${name}.jpg`;

export const PAGES = [
  {
    path: "/",
    title: "WTS School — курси для ресторанів і харчових виробництв",
    description:
      "Семінар-тренінг школа WTS: підвищення кваліфікації для кухарів, офіціантів і керівників закладів. Харчова безпека (HACCP), кулінарія, сервіс, сертифікати.",
    image: og("home"),
    imageAlt: "Робочий стіл кухаря: нотатник, ніж, томати та зелень на кухні",
  },
  {
    path: "/courses",
    name: "Курси",
    title: "Актуальні курси та запис на навчання — WTS School",
    description:
      "Курси WTS School, на які зараз відкрито запис: дати, формат і вартість навчання для працівників ресторанів, кафе та харчових виробництв. Заявка онлайн.",
    image: og("courses"),
    imageAlt: "Навчальна кухня з робочими столами",
  },
  {
    path: "/programs",
    name: "Програми",
    title: "Програми підвищення кваліфікації — WTS School",
    description:
      "Типові програми WTS School: технологія кулінарної продукції, кухні народів світу, сервіс, ресторанна справа, обладнання та фінанси. Зміст і обсяг у PDF.",
    image: og("programs"),
    imageAlt: "Страви кухонь народів світу",
  },
  {
    path: "/articles",
    name: "Матеріали",
    title: "Статті про HACCP і нормативні документи — WTS School",
    description:
      "Корисні матеріали для працівників харчової сфери: статті про HACCP і токсичні речовини, накази та закони України про безпечність харчових продуктів.",
    image: og("articles"),
    imageAlt: "Ведення записів HACCP на кухні",
  },
  {
    path: "/articles/article-basics",
    parent: "/articles",
    type: "article",
    name: "Базова інформація про HACCP",
    title: "Що таке HACCP: базова інформація — WTS School",
    description:
      "Основи HACCP для офіціантів, служби доставки та обслуговуючого персоналу — усіх, хто не має прямого контакту з продуктами харчування та їх приготуванням.",
    image: og("article-basics"),
    imageAlt: "Харчові алергени на робочому столі",
  },
  {
    path: "/articles/article-advanced",
    parent: "/articles",
    type: "article",
    name: "Поглиблюємо знання про HACCP",
    title: "HACCP поглиблено: розробка і впровадження — WTS School",
    description:
      "Матеріали з HACCP для працівників, які розробляють і впроваджують систему харчової безпеки на підприємстві. Підготовка до навчання і тестування.",
    image: og("article-advanced"),
    imageAlt: "Ведення записів HACCP на кухні",
  },
  {
    path: "/articles/article-toxics",
    parent: "/articles",
    type: "article",
    name: "Основи роботи з токсичними речовинами",
    title: "Робота з токсичними речовинами на кухні — WTS School",
    description:
      "Основи безпечної роботи з мийними та дезінфекційними засобами, приманками для шкідників і реагентами для працівників харчових підприємств.",
    image: og("article-toxics"),
    imageAlt: "Зберігання мийних і дезінфекційних засобів",
  },
  {
    path: "/sertificates",
    name: "Перевірка сертифіката",
    title: "Перевірка сертифіката онлайн — WTS School",
    description:
      "Перевірте справжність сертифіката WTS School онлайн: введіть серію та номер, зазначені на документі, і отримайте дані про виданий сертифікат.",
    image: og("certificates"),
    imageAlt: "Сертифікат WTS School",
  },
  {
    path: "/about",
    name: "Про школу",
    title: "Про школу: семінар-тренінг школа WTS",
    description:
      "Навчаємо кухарів, офіціантів і керівників ресторанів, кафе та харчових виробництв. Курси з харчової безпеки (HACCP), кулінарії та обслуговування гостей.",
    image: og("about"),
    imageAlt: "Навчальна аудиторія",
  },
  {
    path: "/about/legal-info",
    parent: "/about",
    name: "Контакти",
    title: "Контакти та юридична інформація — WTS School",
    description:
      "Телефон, електронна пошта та юридична адреса семінар-тренінг школи WTS у Києві, а також види економічної діяльності за КВЕД.",
    image: og("about"),
    imageAlt: "Навчальна аудиторія",
  },
  {
    path: "/about/offer",
    parent: "/about",
    name: "Публічна оферта",
    title: "Публічна оферта — WTS School",
    description:
      "Публічна оферта WTS School: договір про надання інформаційних послуг на користь третьої особи, умови навчання та оплати.",
    image: og("about"),
    imageAlt: "Навчальна аудиторія",
  },
  {
    path: "/about/payment",
    parent: "/about",
    name: "Реквізити для оплати",
    title: "Реквізити для оплати навчання — WTS School",
    description:
      "Реквізити WTS School для оплати навчання через банк або інтернет-банкінг: отримувач, код, рахунок IBAN і банк.",
    image: og("about"),
    imageAlt: "Навчальна аудиторія",
  },
];

const HOME = PAGES[0];
const byPath = new Map(PAGES.map((page) => [page.path, page]));

const hidden = (title) => ({
  title: `${title} — ${SITE_NAME}`,
  description: HOME.description,
  image: HOME.image,
  imageAlt: HOME.imageAlt,
  noindex: true,
});

export const COURSE_PAGE = {
  title: "Курс — WTS School",
  description: byPath.get("/courses").description,
  image: og("courses"),
  imageAlt: "Навчальна кухня з робочими столами",
};
export const APP_PAGE = hidden("Особистий кабінет");
export const NOT_FOUND_PAGE = hidden("Сторінку не знайдено");
export const COURSE_NOT_FOUND_PAGE = hidden("Курс не знайдено");

const APP_PAGES = [
  ["/auth/registration", hidden("Реєстрація")],
  ["/auth", hidden("Вхід до кабінету")],
  ["/cabinet", APP_PAGE],
  ["/admin", hidden("Адміністрування")],
  ["/ui-kit", hidden("UI Kit")],
];

const COURSE_PATH = /^\/courses\/[1-9]\d*$/;

export function pageFor(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = byPath.get(path);
  if (page) return page;
  if (COURSE_PATH.test(path)) return { ...COURSE_PAGE, path, parent: "/courses" };
  const app = APP_PAGES.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return app ? app[1] : NOT_FOUND_PAGE;
}

export function pageForCourse(course) {
  const details = [course.schedule, course.format, course.price].filter(Boolean).join(" · ");
  const text = [course.description || `${course.kind}: ${course.title}`, details]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return {
    ...COURSE_PAGE,
    path: `/courses/${course.id}`,
    parent: "/courses",
    name: course.title,
    title: `${course.title} — ${SITE_NAME}`,
    description: text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text,
  };
}
