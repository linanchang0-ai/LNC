// 为「主图是背面」的商品生成候选图拼图：每行一个商品，最多 6 张候选图
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const inv = JSON.parse(fs.readFileSync(path.join(root, ".workbuddy/images-inventory.json"), "utf8"));
const flags = JSON.parse(fs.readFileSync(path.join(root, ".workbuddy/fb-flags.json"), "utf8"));
const outDir = path.join(root, ".workbuddy/candidates");
const thumbDir = path.join(root, ".workbuddy/thumbs");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(thumbDir, { recursive: true });

const COLS = 6;
const ROWS = 4;
const CELL = 240;
const PAD = 6;
const PER_SHEET = COLS * ROWS;

async function thumb(url) {
  const key = url.split("/").pop();
  const file = path.join(thumbDir, key.replace(/\.[a-z]+$/i, "") + "-c62.jpg");
  if (fs.existsSync(file)) return file;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(buf).metadata();
  const top = Math.round((meta.height || 1000) * 0.02);
  const h = Math.min(Math.round((meta.height || 1000) * 0.62), (meta.height || 1000) - top);
  await sharp(buf)
    .extract({ left: 0, top, width: meta.width, height: h })
    .resize({ width: CELL - 4, height: CELL - 4, fit: "contain", background: "#ffffff" })
    .jpeg({ quality: 84 })
    .toFile(file);
  return file;
}

const targets = flags.B.map((id) => inv.find((r) => r.id === id)).filter(Boolean);
const manifest = [];
const OFFSET = Number(process.env.OFFSET || 0);
const PREFIX = process.env.PREFIX || "cand";

for (let s = 0; s < targets.length; s += ROWS) {
  const group = targets.slice(s, s + ROWS);
  const W = COLS * CELL + (COLS + 1) * PAD;
  const H = ROWS * CELL + (ROWS + 1) * PAD;
  const comps = [];
  const rows = [];
  for (let r = 0; r < group.length; r += 1) {
    const p = group[r];
    const all = [...new Set([p.image_url, ...(p.gallery || []), ...Object.values(p.color_images || {}), ...Object.values(p.detail_images_by_color || {}).flat()])];
    const urls = all.slice(OFFSET, OFFSET + COLS);
    if (!urls.length) continue;
    const cells = [];
    for (let c = 0; c < urls.length; c += 1) {
      const left = PAD + c * (CELL + PAD);
      const top = PAD + r * (CELL + PAD);
      comps.push({ input: await thumb(urls[c]), left, top });
      const label = Buffer.from(
        `<svg width="62" height="26"><rect width="62" height="26" fill="#111"/><text x="31" y="19" font-family="Arial" font-size="15" font-weight="bold" fill="#fff" text-anchor="middle">R${r + 1}-${OFFSET + c + 1}</text></svg>`,
      );
      comps.push({ input: label, left: left + 4, top: top + 4 });
      cells.push(urls[c]);
    }
    rows.push({ row: r + 1, id: p.id, slug: p.slug, total: all.length, cells });
  }
  if (!rows.length) continue;
  const name = `${PREFIX}-${s + 1}-${s + group.length}.jpg`;
  const out = path.join(outDir, name);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#cccccc" } })
    .composite(comps)
    .jpeg({ quality: 85 })
    .toFile(out);
  fs.writeFileSync(out.replace(/\.jpg$/, ".json"), JSON.stringify(rows, null, 0));
  manifest.push({ file: out, rows: rows.length });
  console.log(name, rows.length, "行");
}
