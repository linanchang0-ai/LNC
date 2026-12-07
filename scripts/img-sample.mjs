// 下载主图缩略图，用于正反面识别（只读，不写库）
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = new URL("../.workbuddy/img-check/", import.meta.url);
fs.mkdirSync(dir, { recursive: true });
const rows = JSON.parse(fs.readFileSync(new URL("../.workbuddy/images-inventory.json", import.meta.url), "utf8"));

const n = Number(process.argv[2] || 8);
const start = Number(process.argv[3] || 0);
const picks = rows.slice(start, start + n);

let i = 0;
for (const r of picks) {
  i += 1;
  const buf = Buffer.from(await (await fetch(r.image_url)).arrayBuffer());
  const out = path.join(dir.pathname.replace(/^\/([A-Za-z]:)/, "$1"), `s${start + i}.jpg`);
  await sharp(buf).resize({ width: 560, height: 560, fit: "inside" }).jpeg({ quality: 82 }).toFile(out);
  console.log(`${start + i}\t${r.slug}\t${out}`);
}
