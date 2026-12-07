// 只读审计：统计 Supabase Storage 各桶占用，并找出没有被商品/轮播引用的孤儿图。
// 用法：SUPABASE_ACCESS_TOKEN=sbp_xxx node scripts/storage-audit.mjs
// 需要 Management API 的个人访问令牌（不是 anon key）。
// 默认只读；加 --delete 才会真的删除孤儿对象，且删的是 storage.objects 记录。

const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error("缺少 SUPABASE_ACCESS_TOKEN（sbp_ 开头）。");
  process.exit(1);
}

const PROJECT_REF = process.env.SUPABASE_PROJECT_REF ?? "hffptjdlcrpewcdhvcub";
const shouldDelete = process.argv.includes("--delete");
const API = `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`;

async function sql(query) {
  const response = await fetch(API, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status} ${text.slice(0, 300)}`);
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const mb = (bytes) => `${(Number(bytes ?? 0) / 1024 / 1024).toFixed(1)} MB`;

async function main() {
  const buckets = await sql(`
    select bucket_id,
           count(*) as files,
           sum(coalesce((metadata->>'size')::bigint, 0)) as bytes
    from storage.objects
    group by bucket_id
    order by bytes desc;
  `);
  console.log("== 各桶占用 ==");
  for (const row of buckets) console.log(`${row.bucket_id}: ${row.files} 个文件, ${mb(row.bytes)}`);
  console.log(`合计: ${mb(buckets.reduce((sum, row) => sum + Number(row.bytes ?? 0), 0))}`);

  const objects = await sql(`
    select bucket_id, name, coalesce((metadata->>'size')::bigint, 0) as bytes
    from storage.objects
    order by bytes desc;
  `);

  let haystack = "";
  try {
    const products = await sql(`
      select id, name, image_url, gallery, color_images, detail_images_by_color
      from products;
    `);
    haystack += JSON.stringify(products);
  } catch (error) {
    console.warn("读取 products 失败，跳过商品引用比对：", error.message);
  }
  for (const table of ["homepage_slides", "slides"]) {
    try {
      haystack += JSON.stringify(await sql(`select * from ${table};`));
    } catch {
      // 表不存在就忽略
    }
  }

  const orphans = objects.filter((row) => !haystack.includes(row.name));
  const orphanBytes = orphans.reduce((sum, row) => sum + Number(row.bytes ?? 0), 0);

  console.log("\n== 最大的 15 个文件 ==");
  for (const row of objects.slice(0, 15)) console.log(`${mb(row.bytes)}\t${row.bucket_id}/${row.name}`);

  console.log(`\n== 未被引用的文件：${orphans.length} 个, ${mb(orphanBytes)} ==`);
  for (const row of orphans.slice(0, 30)) console.log(`${mb(row.bytes)}\t${row.bucket_id}/${row.name}`);
  if (orphans.length > 30) console.log(`…… 还有 ${orphans.length - 30} 个`);

  if (!shouldDelete) {
    console.log("\n只读模式结束。确认清单无误后再加 --delete 执行。");
    return;
  }

  console.log("\n开始删除孤儿对象记录……");
  let removed = 0;
  for (const row of orphans) {
    try {
      const result = await sql(
        `delete from storage.objects where bucket_id = ${JSON.stringify(row.bucket_id)} and name = ${JSON.stringify(row.name)} returning name;`,
      );
      removed += Array.isArray(result) ? result.length : 0;
    } catch (error) {
      console.warn(`删除失败 ${row.name}: ${error.message}`);
    }
  }
  console.log(`已删除 ${removed} 条记录。请到后台确认额度与站点是否恢复。`);
}

void main().catch((error) => {
  console.error("审计失败：", error.message);
  process.exit(1);
});
