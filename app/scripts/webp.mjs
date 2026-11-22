import path from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    widths: { type: "string" },
    crop: { type: "string" },
    quality: { type: "string", default: "75" },
  },
});

const [src, destBase] = positionals;
if (!src || !destBase || !values.widths) {
  console.error("node scripts/webp.mjs <src> <dest-base> --widths 800,1600 [--crop left,top,width,height] [--quality 75]");
  process.exit(1);
}

const widths = values.widths.split(",").map(Number);
const quality = Number(values.quality);
const crop = values.crop?.split(",").map(Number);

for (const width of widths) {
  let image = sharp(src);
  if (crop) {
    const [left, top, w, h] = crop;
    image = image.extract({ left, top, width: w, height: h });
  }
  const out = `${destBase}-${width}.webp`;
  const info = await image
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toFile(out);
  console.log(`${path.basename(out)}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
