import fs from "node:fs/promises";
import path from "node:path";

import { headHtml } from "../src/seo/head.js";
import { APP_PAGE, COURSE_PAGE, NOT_FOUND_PAGE, PAGES, SITE_URL } from "../src/seo/pages.js";

const PLACEHOLDER = '<meta name="seo" />';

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
      const write = async (file, page) => {
        const target = path.join(outDir, file);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, template.replace(PLACEHOLDER, () => headHtml(page)));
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
