// 把「主图是背面」的商品主图换成同款正面图
// 映射：.workbuddy/front-map.json  { "<商品序号>": <正面前景图在该商品去重图片列表中的 1-based 位置> }
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(root, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
    }),
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const HEADERS = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" };

const inv = JSON.parse(fs.readFileSync(path.join(root, ".workbuddy/images-inventory.json"), "utf8"));
const map = JSON.parse(fs.readFileSync(path.join(root, ".workbuddy/front-map.json"), "utf8"));

const backup = [];
const changed = [];

for (const [n, idx] of Object.entries(map)) {
  const p = inv[Number(n) - 1];
  if (!p) throw new Error(`序号不存在: ${n}`);
  const urls = [...new Set([p.image_url, ...(p.gallery || []), ...Object.values(p.color_images || {}), ...Object.values(p.detail_images_by_color || {}).flat()])];
  const target = urls[idx - 1];
  if (!target) throw new Error(`${n} 取不到第 ${idx} 张`);
  if (target === p.image_url) continue;

  backup.push({ n, id: p.id, slug: p.slug, old: p.image_url, new: target });

  const colorImages = { ...(p.color_images || {}) };
  for (const [color, url] of Object.entries(colorImages)) if (url === p.image_url) colorImages[color] = target;

  const res = await fetch(`${URL_}/rest/v1/products?id=eq.${p.id}`, {
    method: "PATCH",
    headers: HEADERS,
    body: JSON.stringify({ image_url: target, color_images: colorImages }),
  });
  if (!res.ok) throw new Error(`PATCH 失败 ${n}: ${res.status} ${await res.text()}`);
  changed.push({ n, id: p.id, slug: p.slug, newUrl: target });
}

fs.writeFileSync(path.join(root, ".workbuddy/backup-front-images-2026-12-08.json"), JSON.stringify(backup, null, 1));
console.log(`已替换 ${changed.length} 个商品主图，备份 .workbuddy/backup-front-images-2026-12-08.json`);

// 生成改后核对拼图（每行 5 个新主图）
const cells = [];
for (const c of changed) {
  const thumbDir = path.join(root, ".workbuddy/thumbs-new");
  fs.mkdirSync(thumbDir, { recursive: true });
  const file = path.join(thumbDir, `${c.n}.jpg`);
  const buf = Buffer.from(await (await fetch(c.newUrl)).arrayBuffer());
  const meta = await sharp(buf).metadata();
  const top = Math.round((meta.height || 1000) * 0.02);
  const h = Math.min(Math.round((meta.height || 1000) * 0.62), (meta.height || 1000) - top);
  await sharp(buf)
    .extract({ left: 0, top, width: meta.width, height: h })
    .resize({ width: 300, height: 300, fit: "contain", background: "#ffffff" })
    .jpeg({ quality: 84 })
    .toFile(file);
  cells.push({ file, n: c.n });
}

const COLS = 5;
const CELL = 304;
const PAD = 6;
for (let i = 0; i < cells.length; i += COLS * 4) {
  const chunk = cells.slice(i, i + COLS * 4);
  const W = COLS * CELL + (COLS + 1) * PAD;
  const rows = Math.ceil(chunk.length / COLS);
  const H = rows * CELL + (rows + 1) * PAD;
  const comps = [];
  chunk.forEach((c, j) => {
    const left = PAD + (j % COLS) * (CELL + PAD);
    const top = PAD + Math.floor(j / COLS) * (CELL + PAD);
    comps.push({ input: c.file, left, top });
    comps.push({
      input: Buffer.from(
        `<svg width="52" height="30"><rect width="52" height="30" fill="#111"/><text x="26" y="22" font-family="Arial" font-size="17" font-weight="bold" fill="#fff" text-anchor="middle">${c.n}</text></svg>`,
      ),
      left: left + 4,
      top: top + 4,
    });
  });
  const out = path.join(root, `.workbuddy/candidates/after-${i + 1}.jpg`);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#cccccc" } }).composite(comps).jpeg({ quality: 85 }).toFile(out);
  console.log("核对图:", out);
}
