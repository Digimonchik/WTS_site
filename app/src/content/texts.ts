export interface TextEntry {
  value: string;
  section: string;
  note?: string;
}

const define = <T extends Record<string, TextEntry>>(entries: T) => entries;

export const TEXTS = define({
  "header.logo-mark": { value: "WTS", section: "header", note: "Перша частина логотипа" },
  "header.logo-word": { value: "School", section: "header", note: "Друга частина логотипа" },
  "header.nav-courses": { value: "Курси", section: "header", note: "Пункт меню" },
  "header.nav-materials": { value: "Матеріали", section: "header", note: "Пункт меню" },
  "header.nav-certificates": { value: "Сертифікати", section: "header", note: "Пункт меню" },
  "header.nav-about": { value: "Про школу", section: "header", note: "Пункт меню" },
  "header.cta": { value: "Обрати курс", section: "header", note: "Помаранчева кнопка праворуч" },
  "header.account": { value: "Особистий кабінет", section: "header", note: "Підказка для іконки акаунта, коли користувач увійшов" },
  "header.login": { value: "Увійти", section: "header", note: "Підказка для іконки акаунта, коли користувач не увійшов" },
  "header.menu-close": { value: "Закрити меню", section: "header", note: "Підказка для кнопки закриття меню на мобільному" },
  "header.menu": { value: "Меню", section: "header", note: "Підказка для кнопки меню на мобільному" },

  "footer.tagline": {
    value: "Семінар-тренінг школа.\nЗнання для впевнених дій.",
    section: "footer",
    note: "Під логотипом. Перенос рядка зберігається",
  },
  "footer.col-learning": { value: "Навчання", section: "footer", note: "Заголовок колонки" },
  "footer.link-choose": { value: "Обрати курс", section: "footer" },
  "footer.link-programs": { value: "Програми курсів", section: "footer" },
  "footer.link-materials": { value: "Корисні матеріали", section: "footer" },
  "footer.link-cabinet": { value: "Особистий кабінет", section: "footer" },
  "footer.col-school": { value: "WTS School", section: "footer", note: "Заголовок колонки" },
  "footer.link-about": { value: "Про нас", section: "footer" },
  "footer.link-how": { value: "Як навчаємось", section: "footer", note: "Поки не показується на сайті: немає сторінки, куди вести" },
  "footer.link-check": { value: "Перевірити сертифікат", section: "footer" },
  "footer.link-faq": { value: "Поширені питання", section: "footer", note: "Поки не показується на сайті: немає сторінки, куди вести" },
  "footer.contact-title": { value: "Маєте питання?", section: "footer" },
  "footer.contact-text": {
    value: "Зв’яжіться зі школою,\nщоб уточнити деталі навчання.",
    section: "footer",
  },
  "footer.contact-link": { value: "Контакти школи", section: "footer" },
  "footer.copyright": { value: "© WTS School", section: "footer" },
  "footer.legal-offer": { value: "Публічна оферта", section: "footer" },
  "footer.legal-payment": { value: "Реквізити для оплати", section: "footer" },
  "footer.to-top": { value: "На початок", section: "footer" },
  "footer.instagram": { value: "WTS School в Instagram", section: "footer", note: "Підказка для іконки" },
  "footer.facebook": { value: "WTS School у Facebook", section: "footer", note: "Підказка для іконки" },

  "not-found.code": { value: "Помилка 404", section: "not-found", note: "Невеликий напис над заголовком" },
  "not-found.title": { value: "Сторінку не знайдено", section: "not-found" },
  "not-found.text": {
    value: "Можливо, посилання застаріло або в адресі помилка. Поверніться на головну або оберіть курс.",
    section: "not-found",
  },
  "not-found.home": { value: "На головну", section: "not-found", note: "Синя кнопка" },
  "not-found.courses": { value: "Обрати курс", section: "not-found", note: "Біла кнопка" },
});

export type TextKey = keyof typeof TEXTS;

export const TEXT_KEYS = Object.keys(TEXTS) as TextKey[];
