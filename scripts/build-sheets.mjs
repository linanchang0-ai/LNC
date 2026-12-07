// 生成带序号的主图拼图，便于逐格判断正反面
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const inv = JSON.parse(fs.readFileSync(path.join(root, ".workbuddy/images-inventory.json"), "utf8"));
const outDir = path.join(root, ".workbuddy/sheets");
const thumbDir = path.join(root, ".workbuddy/thumbs");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(thumbDir, { recursive: true });

const CELL = Number(process.env.CELL || 300);
const COLS = Number(process.env.COLS || 4);
const ROWS = Number(process.env.ROWS || 4);
const PAD = 6;
const PER = COLS * ROWS;

async function thumb(url) {
  const key = url.split("/").pop();
  const crop = Number(process.env.CROP || 0);
  const suffix = crop ? `-c${Math.round(crop * 100)}` : "";
  const file = path.join(thumbDir, key.replace(/\.[a-z]+$/i, "") + suffix + ".jpg");
  if (fs.existsSync(file)) return file;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  let img = sharp(buf);
  if (crop) {
    const meta = await img.metadata();
    const top = Math.round((meta.height || 1000) * 0.02);
    const height = Math.round((meta.height || 1000) * crop);
    img = sharp(buf).extract({ left: 0, top, width: meta.width, height: Math.min(height, meta.height - top) });
  }
  await img
    .resize({ width: CELL - 4, height: CELL - 4, fit: "contain", background: "#ffffff" })
    .jpeg({ quality: 82 })
    .toFile(file);
  return file;
}

async function sheet(entries, outPath) {
  const W = COLS * CELL + (COLS + 1) * PAD;
  const H = ROWS * CELL + (ROWS + 1) * PAD;
  const comps = [];
  for (let i = 0; i < entries.length; i += 1) {
    const left = PAD + (i % COLS) * (CELL + PAD);
    const top = PAD + Math.floor(i / COLS) * (CELL + PAD);
    const file = await thumb(entries[i].url);
    comps.push({ input: file, left, top });
    const label = Buffer.from(
      `<svg width="46" height="34"><rect width="46" height="34" rx="4" fill="#111"/><text x="23" y="25" font-family="Arial" font-size="21" font-weight="bold" fill="#fff" text-anchor="middle">${i + 1}</text></svg>`,
    );
    comps.push({ input: label, left: left + 4, top: top + 4 });
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: "#cccccc" } })
    .composite(comps)
    .jpeg({ quality: 84 })
    .toFile(outPath);
}

const start = Number(process.argv[2] || 0);
const count = Number(process.argv[3] || PER);
const entries = inv.slice(start, start + count).map((r, i) => ({
  n: start + i + 1,
  id: r.id,
  slug: r.slug,
  url: r.image_url,
}));

const sheets = [];
for (let i = 0; i < entries.length; i += PER) {
  const chunk = entries.slice(i, i + PER);
  const name = `sheet-${start + i + 1}-${start + i + chunk.length}.jpg`;
  const out = path.join(outDir, name);
  await sheet(chunk, out);
  sheets.push({ file: out, cells: chunk });
  fs.writeFileSync(path.join(outDir, name.replace(/\.jpg$/, ".json")), JSON.stringify(chunk, null, 0));
  console.log(name, chunk.length);
}
