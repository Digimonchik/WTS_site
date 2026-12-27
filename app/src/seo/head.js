import { PAGES, SITE_NAME, SITE_URL } from "./pages.js";

const absolute = (path) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

const ORGANIZATION = {
  "@type": "EducationalOrganization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: "Семінар-тренінг школа WTS",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/icon-512.png`,
  email: "info@w-ts.com.ua",
  telephone: "+380980625868",
  address: {
    "@type": "PostalAddress",
    streetAddress: "вул. Регенераторна, 4",
    addressLocality: "Київ",
    postalCode: "02160",
    addressCountry: "UA",
  },
  sameAs: ["https://www.instagram.com/wts_school/", "https://www.facebook.com/people/%D0%A1%D0%B5%D0%BC%D1%96%D0%BD%D0%B0%D1%80-%D1%82%D1%80%D0%B5%D0%BD%D1%96%D0%BD%D0%B3-%D1%88%D0%BA%D0%BE%D0%BB%D0%B0-WTS/100064810217621/"],
};

function structuredData(page) {
  if (page.noindex || !page.path) return null;
  const url = absolute(page.path);
  const graph = [];

  if (page.path === "/") {
    graph.push(ORGANIZATION, {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url,
      name: SITE_NAME,
      inLanguage: "uk",
      publisher: { "@id": ORGANIZATION["@id"] },
    });
  } else {
    const parent = PAGES.find((p) => p.path === page.parent);
    const trail = [{ name: "Головна", path: "/" }, parent, page].filter((item) => item?.name);
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: trail.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absolute(item.path),
      })),
    });
  }

  if (page.type === "article") {
    graph.push({
      "@type": "Article",
      headline: page.name,
      description: page.description,
      image: `${SITE_URL}${page.image}`,
      inLanguage: "uk",
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
      publisher: ORGANIZATION,
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function headTags(page) {
  const url = page.path ? absolute(page.path) : null;
  const image = `${SITE_URL}${page.image}`;
  const meta = [
    { name: "description", content: page.description },
    { name: "robots", content: page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "uk_UA" },
    { property: "og:type", content: page.type ?? "website" },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    ...(url ? [{ property: "og:url", content: url }] : []),
    { property: "og:image", content: image },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: page.imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: page.title },
    { name: "twitter:description", content: page.description },
    { name: "twitter:image", content: image },
  ];
  return {
    title: page.title,
    meta,
    canonical: page.noindex ? null : url,
    jsonLd: structuredData(page),
  };
}

const escape = (value) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const jsonLdText = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

export function headHtml(page) {
  const { title, meta, canonical, jsonLd } = headTags(page);
  return [
    `<title>${escape(title)}</title>`,
    ...meta.map((tag) => {
      const key = tag.name ? "name" : "property";
      return `<meta ${key}="${tag[key]}" content="${escape(tag.content)}" data-seo />`;
    }),
    ...(canonical ? [`<link rel="canonical" href="${escape(canonical)}" data-seo />`] : []),
    ...(jsonLd ? [`<script type="application/ld+json" data-seo>${jsonLdText(jsonLd)}</script>`] : []),
  ].join("\n  ");
}
