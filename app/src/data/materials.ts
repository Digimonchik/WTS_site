export type MaterialTone = "blue" | "orange" | "plum" | "green";

export interface Material {
  id: string;
  title: string;
  href: string;
  external: boolean;
  tone: MaterialTone;
}

export const MATERIALS: Material[] = [
  {
    id: "haccp-basics",
    title: "Базова інформація про HACCP",
    href: "/articles/article-basics",
    external: false,
    tone: "blue",
  },
  {
    id: "haccp-advanced",
    title: "Поглиблюємо знання про HACCP",
    href: "/articles/article-advanced",
    external: false,
    tone: "orange",
  },
  {
    id: "toxics",
    title: "Основи роботи з токсичними речовинами",
    href: "/articles/article-toxics",
    external: false,
    tone: "plum",
  },
  {
    id: "haccp-requirements",
    title: "Вимоги до впровадження HACCP",
    href: "https://zakon.rada.gov.ua/laws/show/z1704-12#Text",
    external: true,
    tone: "green",
  },
  {
    id: "food-safety",
    title: "Безпечність та якість харчових продуктів",
    href: "https://zakon.rada.gov.ua/laws/show/771/97-%D0%B2%D1%80#Text",
    external: true,
    tone: "blue",
  },
  {
    id: "drinking-water-hygiene",
    title: "Гігієнічні вимоги до питної води",
    href: "https://zakon.rada.gov.ua/laws/show/z0452-10#Text",
    external: true,
    tone: "orange",
  },
  {
    id: "haccp-changes",
    title: "Зміни до вимог щодо процедур HACCP",
    href: "https://zakon.rada.gov.ua/laws/show/z1517-15#n2",
    external: true,
    tone: "plum",
  },
  {
    id: "moh-280",
    title: "Зміни до наказу МОЗ № 280",
    href: "https://zakon.rada.gov.ua/laws/show/z0662-13#n4",
    external: true,
    tone: "green",
  },
  {
    id: "drinking-water",
    title: "Питна вода та водопостачання",
    href: "https://zakon.rada.gov.ua/laws/show/2918-14#Text",
    external: true,
    tone: "blue",
  },
];
