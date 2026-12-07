// 按用户定价规则批量改价
// 球员版短袖 230 / 球员版长袖 260 / 复古短袖 250 / 复古长袖 270
// 仅改「有把握」的三组：240 非复古→230、240 复古→250、长袖分类里的复古 260→270
// 其余（260 长袖、250 复古短袖、270 复古长袖、230 女装/6 条矛盾款、340 NBA/卫衣）保持不动
import fs from "node:fs";

const env = Object.fromEntries(
  fs
    .readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
    }),
);

const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const HEADERS = {
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=minimal",
};

const rows = JSON.parse(
  fs.readFileSync(new URL("../.workbuddy/products-snapshot.json", import.meta.url), "utf8"),
);
const isRetro = (r) => /\bretro\b|vintage/i.test((r.name || "") + (r.slug || ""));
const isLongCat = (r) => /manga-larga/.test(r.category || "");

const plan = [];
for (const r of rows) {
  const retro = isRetro(r);
  if (r.price === 240) plan.push({ ...r, to: retro ? 250 : 230 });
  else if (r.price === 260 && isLongCat(r) && retro) plan.push({ ...r, to: 270 });
}

fs.writeFileSync(
  new URL("../.workbuddy/backup-prices-2026-12-08-before-230.json", import.meta.url),
  JSON.stringify(rows.map(({ id, slug, name, price, category }) => ({ id, slug, name, price, category })), null, 0),
);
console.log("待改价:", plan.length, "| 备份已写 .workbuddy/backup-prices-2026-12-08-before-230.json");

const byPrice = new Map();
for (const p of plan) {
  if (!byPrice.has(p.to)) byPrice.set(p.to, []);
  byPrice.get(p.to).push(p.id);
}

let done = 0;
for (const [to, ids] of [...byPrice].sort((a, b) => a[0] - b[0])) {
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const res = await fetch(`${URL_}/rest/v1/products?id=in.(${chunk.join(",")})`, {
      method: "PATCH",
      headers: HEADERS,
      body: JSON.stringify({ price: to }),
    });
    if (!res.ok) throw new Error(`PATCH ${to} 失败 ${res.status} ${await res.text()}`);
    done += chunk.length;
    console.log(`→ ${to} 已改 ${chunk.length} 条（累计 ${done}）`);
  }
}

// 校验：重新拉全表价格分布
const after = [];
for (let from = 0; ; from += 1000) {
  const res = await fetch(
    `${URL_}/rest/v1/products?select=price,category,name&order=id&limit=1000&offset=${from}`,
    { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } },
  );
  const batch = await res.json();
  after.push(...batch);
  if (batch.length < 1000) break;
}
const dist = {};
for (const r of after) dist[r.price] = (dist[r.price] || 0) + 1;
console.log("改后总行数:", after.length);
console.log(
  "价格分布:",
  Object.entries(dist)
    .sort((a, b) => a[0] - b[0])
    .map(([p, n]) => `${p}×${n}`)
    .join("  "),
);
const byType = {};
for (const r of after) {
  const retro = /\bretro\b|vintage/i.test((r.name || "") );
  const long = /manga-larga/.test(r.category || "");
  const k = `${retro ? "复古" : "球员版"}${long ? "长袖" : "短袖"}`;
  byType[k] = byType[k] || {};
  byType[k][r.price] = (byType[k][r.price] || 0) + 1;
}
for (const [k, v] of Object.entries(byType).sort())
  console.log(k.padEnd(8), Object.entries(v).sort((a, b) => a[0] - b[0]).map(([p, n]) => `${p}×${n}`).join("  "));
