// 只读：按「球员版/复古」×「短袖/长袖」给商品分类，并统计当前价格分布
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

async function getAll() {
  const rows = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const res = await fetch(
      `${URL_}/rest/v1/products?select=id,slug,name,price,category,size_options,is_published&order=id&limit=${pageSize}&offset=${from}`,
      { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } },
    );
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const batch = await res.json();
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

function classify(name = "") {
  const n = name.toLowerCase();
  const retro = /\bretro\b|vintage|cl[aá]sica/.test(n);
  const long = /manga larga|manga-larga/.test(n);
  return { retro, long, key: `${retro ? "复古" : "球员版"}${long ? "长袖" : "短袖"}` };
}

const rows = await getAll();
const table = new Map();
for (const r of rows) {
  const c = classify(r.name);
  const k = c.key;
  if (!table.has(k)) table.set(k, new Map());
  const p = table.get(k);
  p.set(r.price, (p.get(r.price) || 0) + 1);
}
console.log("总商品数:", rows.length);
for (const [k, p] of [...table].sort()) {
  console.log(
    k.padEnd(8),
    [...p].sort((a, b) => a[0] - b[0]).map(([pr, n]) => `${pr}×${n}`).join("  "),
  );
}
fs.writeFileSync(
  new URL("../.workbuddy/products-snapshot.json", import.meta.url),
  JSON.stringify(rows.map((r) => ({ ...r, type: classify(r.name).key }))),
);
console.log("快照写入 .workbuddy/products-snapshot.json");
