import { headTags, jsonLdText } from "./head.js";

export function applyHead(page) {
  const { title, meta, canonical, jsonLd } = headTags(page);
  const tags = document.createDocumentFragment();
  const add = (name, attributes, text) => {
    const element = document.createElement(name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    element.setAttribute("data-seo", "");
    if (text) element.textContent = text;
    tags.append(element);
  };

  meta.forEach((attributes) => add("meta", attributes));
  if (canonical) add("link", { rel: "canonical", href: canonical });
  if (jsonLd) add("script", { type: "application/ld+json" }, jsonLdText(jsonLd));

  document.title = title;
  document.head.querySelectorAll("[data-seo]").forEach((element) => element.remove());
  document.head.append(tags);
}
