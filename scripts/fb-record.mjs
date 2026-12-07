// 记录正反面判定：node scripts/fb-record.mjs B "14,18"  /  node scripts/fb-record.mjs ? "19,20"
// 数字为 images-inventory.json 中的 1-based 序号
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const inv = JSON.parse(fs.readFileSync(path.join(root, ".workbuddy/images-inventory.json"), "utf8"));
const file = path.join(root, ".workbuddy/fb-flags.json");
const db = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { B: [], Q: [] };

const kind = process.argv[2] === "?" ? "Q" : "B";
const nums = (process.argv[3] || "")
  .split(/[,，\s]+/)
  .filter(Boolean)
  .map(Number);

for (const n of nums) {
  const row = inv[n - 1];
  if (!row) throw new Error(`序号越界: ${n}`);
  if (!db[kind].includes(row.id)) db[kind].push(row.id);
  const other = kind === "B" ? "Q" : "B";
  db[other] = db[other].filter((id) => id !== row.id);
}
fs.writeFileSync(file, JSON.stringify(db));
console.log(`B=${db.B.length} Q=${db.Q.length}`);
