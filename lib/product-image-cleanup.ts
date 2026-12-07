import type { SupabaseClient } from "@supabase/supabase-js";

export const PRODUCT_IMAGE_BUCKET = "product-images";

const PUBLIC_OBJECT_MARKER = `/object/public/${PRODUCT_IMAGE_BUCKET}/`;
const URL_PATH_PATTERN = /\/object\/public\/product-images\/([^"'\s\\?#]+)/g;

export type ProductImageFields = Record<string, unknown> | null | undefined;

function safeDecode(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

function collectPaths(value: unknown, into: Set<string>) {
  if (typeof value === "string") {
    const pattern = new RegExp(URL_PATH_PATTERN.source, "g");
    for (const match of value.matchAll(pattern)) into.add(safeDecode(match[1]).trim());
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectPaths(item, into);
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value as Record<string, unknown>)) collectPaths(item, into);
  }
}

export function storagePathFromPublicUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const index = value.indexOf(PUBLIC_OBJECT_MARKER);
  if (index === -1) return null;
  const path = value.slice(index + PUBLIC_OBJECT_MARKER.length).split(/[?#]/)[0].trim();
  return path ? safeDecode(path) : null;
}

/**
 * 某个商品自己在存储桶里引用的图片路径。
 * 传入整行数据，任何字段里出现的本商品存储地址都会被算作"仍在使用"，
 * 且只保留 `${productId}/` 前缀下的文件，避免误删别的商品或轮播图的图片。
 */
export function productImagePaths(productId: string, fields: ProductImageFields): Set<string> {
  const collected = new Set<string>();
  if (!fields) return collected;
  collectPaths(fields, collected);
  const prefix = `${productId}/`;
  return new Set([...collected].filter((path) => path.startsWith(prefix)));
}

async function removePaths(supabase: SupabaseClient, paths: string[]) {
  const unique = [...new Set(paths)].filter(Boolean);
  for (let index = 0; index < unique.length; index += 100) {
    await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove(unique.slice(index, index + 100));
  }
  return unique.length;
}

/** 商品保存后，删掉「以前引用、现在不再引用」的图片文件。返回删除数量。 */
export async function pruneReplacedProductImages(
  supabase: SupabaseClient,
  productId: string,
  before: ProductImageFields,
  after: ProductImageFields
): Promise<number> {
  const keep = productImagePaths(productId, after);
  const stale = [...productImagePaths(productId, before)].filter((path) => !keep.has(path));
  if (!stale.length) return 0;
  return removePaths(supabase, stale);
}

/** 商品被彻底删除时，清掉它文件夹下的全部图片。返回删除数量。 */
export async function removeAllProductImages(supabase: SupabaseClient, productId: string): Promise<number> {
  const bucket = supabase.storage.from(PRODUCT_IMAGE_BUCKET);
  const files: string[] = [];
  for (let offset = 0; offset < 10000; offset += 1000) {
    const { data, error } = await bucket.list(productId, { limit: 1000, offset });
    if (error || !data?.length) break;
    for (const entry of data) {
      if (!entry?.name || entry.id === null) continue;
      files.push(`${productId}/${entry.name}`);
    }
    if (data.length < 1000) break;
  }
  if (!files.length) return 0;
  return removePaths(supabase, files);
}
