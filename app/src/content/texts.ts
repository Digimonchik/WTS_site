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

  "home.hero-label": { value: "Банери WTS School", section: "home", note: "Назва каруселі для екранних читачів" },
  "home.hero-prev": { value: "Попередній банер", section: "home", note: "Підказка для стрілки" },
  "home.hero-next": { value: "Наступний банер", section: "home", note: "Підказка для стрілки" },
  "home.hero-1-eyebrow": { value: "WTS School · Підвищення кваліфікації", section: "home", note: "Банер 1, напис над заголовком" },
  "home.hero-1-title": { value: "Нові знання.\nБільше можливостей у професії.", section: "home", note: "Банер 1. Перенос рядка зберігається" },
  "home.hero-1-text": {
    value: "Розвивайте професійні навички. Обирайте програму під свої інтереси, досвід і робочі завдання.",
    section: "home",
    note: "Банер 1",
  },
  "home.hero-1-cta": { value: "Обрати свій курс", section: "home", note: "Банер 1, кнопка" },
  "home.hero-2-eyebrow": { value: "Кулінарна майстерність", section: "home", note: "Банер 2, напис над заголовком" },
  "home.hero-2-title": { value: "Від нових технік\nдо власного стилю.", section: "home", note: "Банер 2. Перенос рядка зберігається" },
  "home.hero-2-text": {
    value: "Розширюйте знання про кухні світу та технології приготування. Знайдіть програму для свого професійного розвитку.",
    section: "home",
    note: "Банер 2",
  },
  "home.hero-2-cta": { value: "Обрати програму", section: "home", note: "Банер 2, кнопка" },
  "home.hero-3-eyebrow": { value: "Сервіс та управління", section: "home", note: "Банер 3, напис над заголовком" },
  "home.hero-3-title": { value: "Сильна команда.\nПродуманий сервіс.", section: "home", note: "Банер 3. Перенос рядка зберігається" },
  "home.hero-3-text": {
    value: "Розвивайте навички організації роботи, обслуговування та управління рестораном. Навчайтеся для нових професійних завдань.",
    section: "home",
    note: "Банер 3",
  },
  "home.hero-3-cta": { value: "Переглянути програми", section: "home", note: "Банер 3, кнопка" },

  "home.audience-eyebrow": { value: "Навчання для вашої роботи", section: "home", note: "Секція «Кому підійде», напис над заголовком" },
  "home.audience-title": { value: "Кому підійде навчання", section: "home", note: "Секція «Кому підійде», заголовок" },
  "home.audience-1-title": { value: "Власникам і керівникам", section: "home", note: "Секція «Кому підійде», картка 1" },
  "home.audience-1-text": { value: "Розвивати команду, організовувати роботу та вдосконалювати сервіс.", section: "home", note: "Секція «Кому підійде», картка 1" },
  "home.audience-2-title": { value: "Працівникам кухні та сервісу", section: "home", note: "Секція «Кому підійде», картка 2" },
  "home.audience-2-text": { value: "Вдосконалювати кулінарні навички та якість обслуговування.", section: "home", note: "Секція «Кому підійде», картка 2" },
  "home.audience-3-title": { value: "Фахівцям, які прагнуть розвитку", section: "home", note: "Секція «Кому підійде», картка 3" },
  "home.audience-3-text": { value: "Оновлювати знання та опановувати нові професійні навички.", section: "home", note: "Секція «Кому підійде», картка 3" },

  "home.programs-eyebrow": { value: "Оберіть свій старт", section: "home", note: "Секція програм, напис над заголовком" },
  "home.programs-title": { value: "Оберіть свою програму", section: "home", note: "Секція програм, заголовок" },
  "home.programs-label": { value: "Курси WTS School", section: "home", note: "Назва каруселі для екранних читачів" },
  "home.programs-status-many": { value: "Програми {from}–{to} із {total}", section: "home", note: "Лічильник, коли видно кілька карток. {from}, {to}, {total} підставляються автоматично" },
  "home.programs-status-one": { value: "Програма {from} із {total}", section: "home", note: "Лічильник на телефоні. {from}, {total} підставляються автоматично" },
  "home.programs-prev": { value: "Попередні курси", section: "home", note: "Підказка для стрілки" },
  "home.programs-next": { value: "Наступні курси", section: "home", note: "Підказка для стрілки" },
  "home.programs-card-eyebrow": { value: "Підвищення кваліфікації", section: "home", note: "Напис угорі кожної картки" },
  "home.programs-card-action": { value: "Переглянути програму", section: "home", note: "Кнопка в картці, відкриває PDF" },
  "home.programs-card-new-tab": { value: "(PDF, відкриється в новій вкладці)", section: "home", note: "Для екранних читачів, не видно на сторінці" },
  "home.programs-note": { value: "Частина програм WTS School. Перелік буде доповнюватися.", section: "home", note: "Примітка під картками" },
  "home.steps-eyebrow": { value: "Зрозумілий шлях", section: "home", note: "Секція кроків, напис над заголовком" },
  "home.steps-title": { value: "Від вибору курсу до навчання — без зайвих кроків.", section: "home", note: "Секція кроків, заголовок" },
  "home.steps-1-title": { value: "Оберіть програму", section: "home", note: "Крок 1" },
  "home.steps-1-text": { value: "Порівняйте рівень, теми та очікуваний результат.", section: "home", note: "Крок 1" },
  "home.steps-2-title": { value: "Створіть кабінет і оплатіть", section: "home", note: "Крок 2" },
  "home.steps-2-text": { value: "Обраний курс залишиться з вами після реєстрації.", section: "home", note: "Крок 2" },
  "home.steps-3-title": { value: "Поверніться до навчання", section: "home", note: "Крок 3" },
  "home.steps-3-text": { value: "Наступний урок і прогрес — на першому екрані кабінету.", section: "home", note: "Крок 3" },
  "home.check-title": { value: "Перевірте сертифікат WTS", section: "home", note: "Секція перевірки сертифіката, заголовок" },
  "home.check-text": { value: "Скористайтеся онлайн-перевіркою, щоб підтвердити справжність сертифіката WTS School.", section: "home", note: "Секція перевірки сертифіката" },
  "home.check-cta": { value: "Перевірити сертифікат", section: "home", note: "Кнопка, веде на сторінку перевірки" },
  "home.check-caption": { value: "Зразки сертифікатів WTS", section: "home", note: "Підпис під картинкою" },
  "home.check-image-alt": { value: "Зразки сертифікатів семінар-тренінг школи WTS", section: "home", note: "Опис картинки для екранних читачів" },
  "home.materials-eyebrow": { value: "Статті та корисні матеріали", section: "home", note: "Секція матеріалів, напис над заголовком" },
  "home.materials-title": { value: "Знання, що стають у пригоді.", section: "home", note: "Секція матеріалів, заголовок" },
  "home.materials-all": { value: "Усі матеріали", section: "home", note: "Посилання праворуч від заголовка" },
  "home.materials-label": { value: "Статті та нормативні матеріали", section: "home", note: "Назва списку для екранних читачів" },
  "home.materials-more": { value: "Показати ще", section: "home", note: "Кнопка під матеріалами на телефоні, показує решту карток" },
  "home.materials-new-tab": { value: "(відкриється в новій вкладці)", section: "home", note: "Для екранних читачів біля зовнішніх посилань" },

  "general.loading": { value: "Завантаження…", section: "general", note: "Для екранних читачів, поки відкривається сторінка" },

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
