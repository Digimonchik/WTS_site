import type { MaterialTone } from "./materials";

import allergens560 from "../assets/images/articles/allergens-560.webp";
import allergens800 from "../assets/images/articles/allergens-800.webp";
import allergens1120 from "../assets/images/articles/allergens-1120.webp";
import records560 from "../assets/images/articles/haccp-records-560.webp";
import records800 from "../assets/images/articles/haccp-records-800.webp";
import records1120 from "../assets/images/articles/haccp-records-1120.webp";
import storage560 from "../assets/images/articles/cleaning-storage-560.webp";
import storage800 from "../assets/images/articles/cleaning-storage-800.webp";
import storage1120 from "../assets/images/articles/cleaning-storage-1120.webp";

export interface LibraryImage {
  src: string;
  srcSet: string;
  mobileSrcSet: string;
}

export interface LibraryArticle {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: MaterialTone;
  image: LibraryImage;
}

export interface LibraryDocument {
  id: string;
  title: string;
  meta: string;
  href: string;
}

const photo = (small: string, medium: string, large: string): LibraryImage => ({
  src: small,
  srcSet: `${small} 560w, ${medium} 800w, ${large} 1120w`,
  mobileSrcSet: `${small} 560w, ${medium} 800w`,
});

export const ARTICLES: LibraryArticle[] = [
  {
    id: "haccp-basics",
    title: "Базова інформація для ознайомлення з HACCP",
    description:
      "Для офіціантів, працівників служби доставки, обслуговуючого персоналу та інших працівників, які не мають прямого контакту з продуктами харчування або процесом їх приготування.",
    href: "/articles/article-basics",
    tone: "blue",
    image: photo(allergens560, allergens800, allergens1120),
  },
  {
    id: "haccp-advanced",
    title: "Матеріали для поглиблення знань з HACCP",
    description: "Для працівників, які розробляють і впроваджують систему харчової безпеки на підприємстві.",
    href: "/articles/article-advanced",
    tone: "orange",
    image: photo(records560, records800, records1120),
  },
  {
    id: "toxics",
    title: "Основи роботи з токсичними речовинами",
    description:
      "Для працівників, які мають справу з токсичними сполуками: мийними та дезінфекційними засобами, приманками для шкідників, реагентами тощо.",
    href: "/articles/article-toxics",
    tone: "plum",
    image: photo(storage560, storage800, storage1120),
  },
];

export const DOCUMENTS: LibraryDocument[] = [
  {
    id: "z1704-12",
    title:
      "Вимоги щодо розробки, впровадження та застосування постійно діючих процедур, заснованих на принципах НАССР",
    meta: "№ 1704/22016 від 9 жовтня 2012 р.",
    href: "https://zakon.rada.gov.ua/laws/show/z1704-12#Text",
  },
  {
    id: "z1517-15",
    title: "Зміни до Вимог щодо процедур, заснованих на принципах НАССР",
    meta: "№ 1517/27962 від 7 грудня 2015 р.",
    href: "https://zakon.rada.gov.ua/laws/show/z1517-15#n2",
  },
  {
    id: "771-97",
    title: "Про основні принципи та вимоги до безпечності та якості харчових продуктів",
    meta: "Закон України № 771/97-ВР",
    href: "https://zakon.rada.gov.ua/laws/show/771/97-%D0%B2%D1%80#Text",
  },
  {
    id: "z0662-13",
    title: "Зміни до наказу МОЗ України від 23 липня 2002 р. № 280",
    meta: "№ 662/23194 від 23 квітня 2013 р.",
    href: "https://zakon.rada.gov.ua/laws/show/z0662-13#n4",
  },
  {
    id: "z0452-10",
    title: "Гігієнічні вимоги до води питної, призначеної для споживання людиною (ДСанПіН 2.2.4-171-10)",
    meta: "Наказ № 452/17747",
    href: "https://zakon.rada.gov.ua/laws/show/z0452-10#Text",
  },
  {
    id: "2918-14",
    title: "Про питну воду та питне водопостачання",
    meta: "Закон України № 2918-III",
    href: "https://zakon.rada.gov.ua/laws/show/2918-14#Text",
  },
];
