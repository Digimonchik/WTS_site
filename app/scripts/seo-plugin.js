import fs from "node:fs/promises";
import path from "node:path";

import { headHtml } from "../src/seo/head.js";
import { APP_PAGE, COURSE_PAGE, NOT_FOUND_PAGE, PAGES, SITE_URL } from "../src/seo/pages.js";

const PLACEHOLDER = '<meta name="seo" />';

const HERO = [
  { media: "(max-width: 1023.98px)", sizes: "100vw", files: { "hero-desk-mobile-448": 448, "hero-desk-mobile-896": 896 } },
  { media: "(min-width: 1024px)", sizes: "(min-width: 1400px) 1400px, 100vw", files: { "hero-desk-1024": 1024, "hero-desk-1536": 1536 } },
];

async function heroPreload(outDir) {
  const assets = await fs.readdir(path.join(outDir, "assets"));
  return HERO.map(({ media, sizes, files }) => {
    const srcSet = Object.entries(files).map(([name, width]) => {
      const file = assets.find((asset) => asset.startsWith(`${name}-`) && asset.length === name.length + 14);
      if (!file) throw new Error(`Немає файлу ${name} у збірці`);
      return `/assets/${file} ${width}w`;
    });
    return `<link rel="preload" as="image" type="image/webp" media="${media}" imagesrcset="${srcSet.join(", ")}" imagesizes="${sizes}" fetchpriority="high" />`;
  }).join("\n  ");
}

export default function seoPages() {
  let outDir;
  let isBuild = false;

  return {
    name: "seo-pages",
    configResolved(config) {
      isBuild = config.command === "build";
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      if (!html.includes(PLACEHOLDER)) throw new Error(`index.html: немає ${PLACEHOLDER}`);
      return isBuild ? html : html.replace(PLACEHOLDER, () => headHtml(PAGES[0]));
    },
    async closeBundle() {
      if (!isBuild) return;
      const template = await fs.readFile(path.join(outDir, "index.html"), "utf8");
      const preload = await heroPreload(outDir);
      const write = async (file, page) => {
        const target = path.join(outDir, file);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, template.replace(PLACEHOLDER, () => (page.path === "/" ? `${headHtml(page)}\n  ${preload}` : headHtml(page))));
      };

      for (const page of PAGES) {
        await fs.access(path.join(outDir, page.image));
        await write(page.path === "/" ? "index.html" : `pages${page.path}.html`, page);
      }
      await write("pages/course.html", COURSE_PAGE);
      await write("pages/app.html", APP_PAGE);
      await write("pages/404.html", NOT_FOUND_PAGE);

      const urls = PAGES.map(({ path: p }) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join("\n");
      await fs.writeFile(
        path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      );
    },
  };
}
