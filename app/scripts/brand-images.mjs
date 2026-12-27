import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";

const { values } = parseArgs({
  options: {
    chrome: { type: "string", default: "C:/Program Files/Google/Chrome/Application/chrome.exe" },
    tmp: { type: "string" },
  },
});
if (!values.tmp) {
  console.error("node scripts/brand-images.mjs --tmp <dir> [--chrome <path>]");
  process.exit(1);
}

const root = fileURLToPath(new URL("..", import.meta.url));
const publicDir = path.join(root, "public");
const images = path.join(root, "src/assets/images");
const tmp = path.resolve(values.tmp);
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(path.join(publicDir, "og"), { recursive: true });

const logo = fs.readFileSync(path.join(publicDir, "logo.svg"), "utf8");
const emblem = [...logo.matchAll(/<path class="st0" d="([^"]+)"\/>/g)].slice(0, 4).map((m) => m[1]);

const icon = ({ radius, scale }) => {
  const size = 512;
  const k = (size * scale) / 215;
  const paths = [emblem[0], emblem[2], emblem[3]].map((d) => `<path fill="#fff" fill-rule="evenodd" d="${d}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#426a9a"/><g transform="translate(${size / 2} ${size / 2}) scale(${k.toFixed(4)}) translate(-250 -124.5)">${paths.join("")}</g></svg>\n`;
};

const rounded = icon({ radius: 104, scale: 0.8 });
const square = icon({ radius: 0, scale: 0.66 });
fs.writeFileSync(path.join(publicDir, "favicon.svg"), rounded);

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png({ compressionLevel: 9, palette: true }).toBuffer();
fs.writeFileSync(path.join(publicDir, "apple-touch-icon.png"), await png(square, 180));
fs.writeFileSync(path.join(publicDir, "icon-192.png"), await png(square, 192));
fs.writeFileSync(path.join(publicDir, "icon-512.png"), await png(square, 512));

const sizes = [16, 32, 48];
const icoImages = await Promise.all(
  sizes.map((size) => sharp(Buffer.from(rounded), { density: 300 }).resize(size, size).png().toBuffer()),
);
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
icoImages.forEach((image, index) => {
  const at = 6 + 16 * index;
  header.writeUInt8(sizes[index], at);
  header.writeUInt8(sizes[index], at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(image.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
fs.writeFileSync(path.join(publicDir, "favicon.ico"), Buffer.concat([header, ...icoImages]));

const CARDS = [
  { id: "home", photo: "home/hero-desk-1536.webp", eyebrow: "Підвищення кваліфікації", title: "Курси для ресторанів і харчових виробництв" },
  { id: "courses", photo: "courses/training-kitchen-1280.webp", eyebrow: "Актуальні курси", title: "Оберіть свій курс" },
  { id: "programs", photo: "programs/world-cuisines-1280.webp", eyebrow: "Програми курсів", title: "Програми підвищення кваліфікації" },
  { id: "articles", photo: "articles/haccp-records-1120.webp", eyebrow: "Корисні матеріали", title: "Статті про HACCP і нормативні документи" },
  { id: "article-basics", photo: "articles/allergens-1120.webp", eyebrow: "Стаття", title: "Базова інформація про HACCP" },
  { id: "article-advanced", photo: "articles/haccp-records-1120.webp", eyebrow: "Стаття", title: "Поглиблюємо знання про HACCP" },
  { id: "article-toxics", photo: "articles/cleaning-storage-1120.webp", eyebrow: "Стаття", title: "Основи роботи з токсичними речовинами" },
  { id: "certificates", photo: "home/certificate-landscape-1280.webp", eyebrow: "Сертифікати WTS", title: "Перевірка сертифіката онлайн", contain: true },
  { id: "about", photo: "about/classroom-1120.webp", eyebrow: "Про школу", title: "Семінар-тренінг школа WTS" },
];

const html = ({ photo, eyebrow, title, contain }) => `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:Inter,sans-serif;background:${contain ? "#f1f5f9" : "#fff"};display:flex}
.text{width:600px;padding:64px 40px 64px 72px;display:flex;flex-direction:column;background:#fff}
.logo{font-size:44px;color:#426a9a}.logo b{font-weight:700}
.eyebrow{margin-top:auto;font-size:26px;color:#426a9a}
h1{margin-top:16px;font-size:58px;line-height:1.12;font-weight:700;color:#333;overflow-wrap:break-word}
.site{margin-top:auto;font-size:26px;font-weight:600;color:#405469}
.photo{flex:1;display:flex;align-items:center;justify-content:center;${contain ? "padding:36px" : ""}}
img{${contain ? "width:100%;height:auto;box-shadow:0 12px 32px rgba(23,45,67,.18)" : "width:600px;height:630px;object-fit:cover"}}
.bar{position:absolute;left:0;top:0;width:14px;height:630px;background:#db8518}</style></head>
<body><div class="bar"></div><div class="text"><div class="logo"><b>WTS</b> School</div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="site">w-ts.com.ua</p></div>
<div class="photo"><img src="${pathToFileURL(path.join(images, photo))}"></div></body></html>`;

for (const card of CARDS) {
  const page = path.join(tmp, `${card.id}.html`);
  const shot = path.join(tmp, `${card.id}.png`);
  fs.writeFileSync(page, html(card));
  execFileSync(values.chrome, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    `--user-data-dir=${path.join(tmp, "profile")}`,
    "--window-size=1200,630",
    "--virtual-time-budget=6000",
    `--screenshot=${shot}`,
    pathToFileURL(page).href,
  ], { stdio: "ignore", timeout: 30000 });
  const info = await sharp(shot)
    .extract({ left: 0, top: 0, width: 1200, height: 630 })
    .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(path.join(publicDir, "og", `${card.id}.jpg`));
  console.log(`${card.id}.jpg ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
}
