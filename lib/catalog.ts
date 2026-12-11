import { categories as fallbackCategories, products, type Category, type Product, type ProductCardData } from "@/data/products";
import { createAdminDataClient } from "@/lib/admin-auth";
import { sortCategoriesForDisplay } from "@/lib/category-order";
import { normalizeProductTranslations } from "@/lib/product-translations";
import { getSupabaseServerClient } from "@/lib/supabase";
import { normalizeRouteSlug } from "@/lib/text";

type CatalogRow = {
  id: string;
  slug: string;
  name: string;
  category: Product["category"];
  price: number;
  created_at: string;
  old_price: number | null;
  short_description: string;
  description: string;
  translations: unknown;
  materials: string[];
  dimensions: string;
  colors: string[];
  size_options: string[] | null;
  color_sizes: Record<string, string[]> | null;
  stock: string;
  inventory_quantity: number | null;
  shipping_fee: number | null;
  featured: boolean;
  featured_at: string | null;
  limited: boolean;
  image_url: string;
  color_images: Record<string, string> | null;
  color_prices: Record<string, number> | null;
  gallery: string[];
  detail_images_by_color: Record<string, string[]> | null;
  is_published: boolean;
};

type CategoryRow = {
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number | null;
};

const useDemoCatalog = process.env.NODE_ENV === "development";

const CATALOG_CACHE_TTL_MS = 120_000;
type CatalogCacheEntry<T> = { at: number; promise: Promise<T> };
let productsCache: CatalogCacheEntry<Product[]> | null = null;

async function loadCatalogCategories(): Promise<Category[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return useDemoCatalog ? fallbackCategories : [];
  const { data, error } = await supabase.from("categories").select("slug, name, description, image_url, sort_order").order("name");
  if (error) {
    console.error("Failed to load catalog categories:", error);
    throw new Error("Failed to load catalog categories.");
  }
  if (!data) return [];

  return sortCategoriesForDisplay(data as CategoryRow[]).map((category) => {
    const fallback = fallbackCategories.find((item) => item.slug === category.slug);
    return {
      slug: category.slug,
      name: category.name,
      label: category.description || fallback?.label || `Explora nuestra colección de ${category.name}.`,
      description: category.description || fallback?.description || `Productos seleccionados en ${category.name}.`,
      image: category.image_url || fallback?.image || "",
    };
  });
}

export async function getCatalogCategories(): Promise<Category[]> {
  return loadCatalogCategories();
}

async function loadCatalogProducts(): Promise<Product[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return useDemoCatalog ? products : [];
  const baseFields = "id, slug, name, category, price, old_price, short_description, description, translations, materials, dimensions, colors, size_options, color_sizes, stock, inventory_quantity, shipping_fee, featured, limited, image_url, color_images, color_prices, gallery, detail_images_by_color, is_published, created_at";
  const fields = baseFields.replace("featured, limited", "featured, featured_at, limited");
  // 旧库可能没有 featured_at / color_sizes / 翻译等列，按缺失程度逐级回退（featured_at 只在第一档存在）。
  const fallbackFields = [
    baseFields,
    baseFields.replace(", color_sizes", ""),
    baseFields.replace(", detail_images_by_color", ""),
    baseFields.replace(", translations", ""),
    baseFields.replace(", color_prices", ""),
    baseFields.replace(", size_options", ""),
    baseFields.replace(", size_options, stock", ", stock").replace(", color_prices", ""),
    baseFields.replace(", translations", "").replace(", color_prices", ""),
    baseFields.replace(", translations", "").replace(", size_options", ""),
    baseFields.replace(", translations", "").replace(", size_options, stock", ", stock").replace(", color_prices", ""),
  ];
  const rows: CatalogRow[] = [];
  const pageSize = 500;
  let selectedFields = fields;
  for (let from = 0; ; from += pageSize) {
    const loadPage = (selection: string) => supabase.from("products").select(selection)
      .eq("is_published", true)
      .order("created_at", { ascending: true }).order("id", { ascending: true })
      .range(from, from + pageSize - 1).overrideTypes<CatalogRow[], { merge: false }>();
    let result = await loadPage(selectedFields);
    if (from === 0) {
      for (const fallbackFieldsQuery of fallbackFields) {
        if (result.error?.code !== "42703") break;
        selectedFields = fallbackFieldsQuery;
        result = await loadPage(selectedFields);
      }
    }
    if (result.error) {
      console.error("Failed to load catalog products:", result.error);
      throw new Error("Failed to load catalog products.");
    }
    const page = result.data ?? [];
    rows.push(...page);
    if (page.length < pageSize) break;
  }

  return rows.map(mapCatalogRow);
}

function mapCatalogRow(row: CatalogRow): Product {
  const fallback = products.find((product) => product.slug === row.slug);
  return {
    ...(fallback ?? { badge: undefined, details: [], oldPrice: undefined }),
    id: row.id,
    databaseId: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    createdAt: row.created_at,
    oldPrice: row.old_price === null ? undefined : Number(row.old_price),
    shortDescription: row.short_description,
    description: row.description,
    translations: normalizeProductTranslations(row.translations) ?? undefined,
    materials: row.materials,
    dimensions: row.dimensions,
    colors: row.colors,
    sizes: row.size_options ?? [],
    colorSizes: row.color_sizes ?? {},
    stock: row.inventory_quantity === null ? row.stock : row.inventory_quantity === 0 ? "Agotado" : row.inventory_quantity <= 5 ? "Pocas unidades" : "En stock",
    inventoryQuantity: row.inventory_quantity ?? undefined,
    shippingFee: Number(row.shipping_fee ?? 0),
    featured: row.featured,
    featuredAt: row.featured_at ?? null,
    limited: row.limited,
    image: row.image_url || row.gallery?.[0] || "",
    colorImages: row.color_images ?? {},
    colorPrices: row.color_prices ?? {},
    gallery: row.image_url ? [row.image_url, ...(row.gallery?.[0] === row.image_url ? row.gallery.slice(1) : row.gallery ?? [])] : row.gallery ?? [],
    detailImagesByColor: row.detail_images_by_color ?? {},
  };
}

const CATALOG_ROW_FIELDS = "id, slug, name, category, price, old_price, short_description, description, translations, materials, dimensions, colors, size_options, color_sizes, stock, inventory_quantity, shipping_fee, featured, limited, image_url, color_images, color_prices, gallery, detail_images_by_color, is_published, created_at";

export async function getCatalogProductBySlug(slug: string): Promise<Product | null> {
  if (!slug) return null;
  const supabase = getSupabaseServerClient();
  if (!supabase) return useDemoCatalog ? products.find((item) => item.slug === slug) ?? null : null;

  const attempts = [
    CATALOG_ROW_FIELDS,
    CATALOG_ROW_FIELDS.replace(", color_sizes", ""),
    CATALOG_ROW_FIELDS.replace(", detail_images_by_color", "").replace(", color_sizes", ""),
    CATALOG_ROW_FIELDS.replace(", translations", "").replace(", color_sizes", ""),
    CATALOG_ROW_FIELDS.replace(", translations", "").replace(", detail_images_by_color", "").replace(", color_sizes", ""),
  ];

  for (const fields of attempts) {
    const { data, error } = await supabase.from("products")
      .select(fields)
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle()
      .overrideTypes<CatalogRow | null, { merge: false }>();
    if (error) {
      if (error.code === "42703") continue;
      console.error("Failed to load catalog product:", error);
      return null;
    }
    if (data) return mapCatalogRow(data);
    break;
  }

  // 历史数据里的 slug 可能带大写、重音或空格，兜底做一次规范化匹配。
  try {
    const all = await getCatalogProducts();
    return all.find((item) => normalizeRouteSlug(item.slug) === normalizeRouteSlug(slug)) ?? null;
  } catch {
    return null;
  }
}

export async function getCatalogProducts(options?: { fresh?: boolean }): Promise<Product[]> {
  if (options?.fresh) return loadCatalogProducts();
  const now = Date.now();
  if (productsCache && now - productsCache.at < CATALOG_CACHE_TTL_MS) {
    return productsCache.promise;
  }
  const promise = loadCatalogProducts();
  productsCache = { at: now, promise };
  try {
    return await promise;
  } catch (error) {
    productsCache = null;
    throw error;
  }
}

export type CatalogSort = "featured" | "newest" | "price-low" | "price-high";
// 价格区间按真实价目划分：230（球员短袖）/ 250、260（复古短袖、球员长袖）/ 270 以上（复古长袖、NBA）
export type CatalogPriceFilter = "under-250" | "250-269" | "over-269";

export type CatalogCardQuery = {
  page?: number;
  pageSize?: number;
  category?: string | null;
  price?: CatalogPriceFilter | null;
  sort?: CatalogSort | null;
};

export type CatalogCardPage = {
  items: ProductCardData[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};

export const DEFAULT_CATALOG_PAGE_SIZE = 24;
const MAX_CATALOG_PAGE_SIZE = 60;

type CardRow = {
  id: string;
  slug: string;
  name: string;
  category: Product["category"];
  price: number;
  old_price: number | null;
  short_description: string | null;
  translations?: unknown;
  size_options?: string[] | null;
  color_sizes?: Record<string, string[]> | null;
  stock?: string | null;
  inventory_quantity?: number | null;
  image_url?: string | null;
  gallery?: string[] | null;
  featured?: boolean | null;
  created_at: string;
};

const CARD_COLUMNS = [
  "id",
  "slug",
  "name",
  "category",
  "price",
  "old_price",
  "short_description",
  "translations",
  "size_options",
  "color_sizes",
  "stock",
  "inventory_quantity",
  "image_url",
  "gallery",
  "featured",
  "created_at",
];

function buildColumnSelection(columns: string[]): string {
  return columns.join(", ");
}

// 旧库可能缺少 translations 或 size_options，按「全量 → 去翻译 → 去尺码 → 都去」逐级回退。
const CARD_SELECTIONS = [
  buildColumnSelection(CARD_COLUMNS),
  buildColumnSelection(CARD_COLUMNS.filter((column) => column !== "color_sizes")),
  buildColumnSelection(CARD_COLUMNS.filter((column) => column !== "translations")),
  buildColumnSelection(CARD_COLUMNS.filter((column) => column !== "color_sizes" && column !== "translations")),
  buildColumnSelection(CARD_COLUMNS.filter((column) => column !== "size_options")),
  buildColumnSelection(CARD_COLUMNS.filter((column) => column !== "translations" && column !== "size_options")),
];

function mapCardRow(row: CardRow): ProductCardData {
  const fallback = products.find((product) => product.slug === row.slug);
  const gallery = row.gallery ?? [];
  const inventory = row.inventory_quantity;
  return {
    id: row.id,
    databaseId: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    createdAt: row.created_at,
    oldPrice: row.old_price === null || row.old_price === undefined ? undefined : Number(row.old_price),
    badge: fallback?.badge,
    shortDescription: row.short_description ?? "",
    translations: normalizeProductTranslations(row.translations) ?? undefined,
    sizes: row.size_options ?? [],
    colorSizes: row.color_sizes ?? {},
    image: row.image_url || gallery[0] || "",
    stock: inventory === null || inventory === undefined
      ? (row.stock ?? "")
      : inventory === 0 ? "Agotado" : inventory <= 5 ? "Pocas unidades" : "En stock",
    featured: Boolean(row.featured),
  };
}

/** 只保留卡片需要的字段，避免把整份商品详情序列化进页面（体积能小一个数量级）。 */
export function toProductCardData(product: Product): ProductCardData {
  return {
    id: product.id,
    databaseId: product.databaseId,
    slug: product.slug,
    name: product.name,
    category: product.category,
    price: product.price,
    createdAt: product.createdAt,
    oldPrice: product.oldPrice,
    badge: product.badge,
    shortDescription: product.shortDescription,
    translations: product.translations,
    sizes: product.sizes,
    image: product.image,
    stock: product.stock,
    featured: product.featured,
  };
}

function paginateDemoCards(query: Required<Pick<CatalogCardQuery, "page" | "pageSize">> & {  category: string | null;
  price: CatalogPriceFilter | null;
  sort: CatalogSort;
}): CatalogCardPage {
  const { page, pageSize, category, price, sort } = query;
  const from = (page - 1) * pageSize;
  const filtered = products
    .filter((product) => !category || product.category === category)
    .filter((product) => {
      if (price === "under-250") return product.price < 250;
      if (price === "250-269") return product.price >= 250 && product.price < 270;
      if (price === "over-269") return product.price >= 270;
      return true;
    })
    .sort((first, second) => {
      if (sort === "price-low") return first.price - second.price;
      if (sort === "price-high") return second.price - first.price;
      if (sort === "newest") return String(second.createdAt ?? "").localeCompare(String(first.createdAt ?? ""));
      return Number(Boolean(second.featured)) - Number(Boolean(first.featured));
    });
  const cards = filtered.slice(from, from + pageSize).map((product) => ({
    id: product.id,
    databaseId: product.databaseId,
    slug: product.slug,
    name: product.name,
    category: product.category,
    price: product.price,
    createdAt: product.createdAt,
    oldPrice: product.oldPrice,
    badge: product.badge,
    shortDescription: product.shortDescription,
    translations: product.translations,
    sizes: product.sizes,
    image: product.image,
    stock: product.stock,
    featured: Boolean(product.featured),
  }));
  return {
    items: cards,
    total: filtered.length,
    page,
    pageSize,
    hasMore: from + cards.length < filtered.length,
  };
}

export async function getCatalogProductCards(query: CatalogCardQuery = {}): Promise<CatalogCardPage> {
  const page = Math.max(1, Math.floor(Number(query.page) || 1));
  const requestedSize = Math.floor(Number(query.pageSize) || DEFAULT_CATALOG_PAGE_SIZE);
  const pageSize = Math.min(MAX_CATALOG_PAGE_SIZE, Math.max(1, requestedSize));
  const category = query.category?.trim() || null;
  const price = query.price ?? null;
  const sort = query.sort ?? "featured";
  const from = (page - 1) * pageSize;

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return paginateDemoCards({ page, pageSize, category, price, sort });
  }

  type OrderSpec = { column: string; ascending: boolean; nullsFirst?: boolean };
  // 「精选」排序：先精选、后设为精选的排前（featured_at 缺失的旧库回退到上架时间倒序）。
  const buildOrders = (useFeaturedAt: boolean): OrderSpec[] => {
    const list: OrderSpec[] =
      sort === "price-low" ? [{ column: "price", ascending: true }]
        : sort === "price-high" ? [{ column: "price", ascending: false }]
          : sort === "newest" ? [{ column: "created_at", ascending: false }]
            : [{ column: "featured", ascending: false }];
    if (sort === "featured" && useFeaturedAt) list.push({ column: "featured_at", ascending: false, nullsFirst: false });
    if (sort !== "newest") list.push({ column: "created_at", ascending: sort === "featured" ? false : true });
    list.push({ column: "id", ascending: sort !== "newest" });
    return list;
  };

  const runPage = (selection: string, useFeaturedAt: boolean) => {
    let request = supabase.from("products").select(selection, { count: "exact" }).eq("is_published", true);
    if (category) request = request.eq("category", category);
    if (price === "under-250") request = request.lt("price", 250);
    else if (price === "250-269") request = request.gte("price", 250).lt("price", 270);
    else if (price === "over-269") request = request.gte("price", 270);
    for (const order of buildOrders(useFeaturedAt)) {
      request = request.order(order.column, { ascending: order.ascending, nullsFirst: order.nullsFirst });
    }
    return request.range(from, from + pageSize - 1);
  };

  let selectionIndex = 0;
  let useFeaturedAt = sort === "featured";
  let result = await runPage(CARD_SELECTIONS[selectionIndex], useFeaturedAt);
  while (result.error?.code === "42703") {
    if (useFeaturedAt) {
      useFeaturedAt = false;
    } else if (selectionIndex < CARD_SELECTIONS.length - 1) {
      selectionIndex += 1;
    } else {
      break;
    }
    result = await runPage(CARD_SELECTIONS[selectionIndex], useFeaturedAt);
  }
  if (result.error) {
    console.error("Failed to load catalog product page:", result.error);
    throw new Error("Failed to load catalog products.");
  }

  const rows = (result.data ?? []) as unknown as CardRow[];
  const items = rows.map(mapCardRow);
  const total = result.count ?? from + items.length;
  return { items, total, page, pageSize, hasMore: from + items.length < total };
}

export async function getCatalogPopularProductIds(): Promise<{ ids: string[]; available: boolean }> {
  const database = createAdminDataClient();
  if (!database) return { ids: [], available: false };

  const quantities = new Map<string, number>();
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await database
      .from("order_items")
      .select("product_id, quantity, orders!inner(payment_status)")
      .eq("orders.payment_status", "Pagado")
      .range(from, from + pageSize - 1);

    if (error) {
      console.error("Could not load paid order items for product popularity.", error);
      return { ids: [], available: false };
    }

    for (const item of data ?? []) {
      if (!item.product_id) continue;
      const productId = String(item.product_id);
      quantities.set(productId, (quantities.get(productId) ?? 0) + Number(item.quantity ?? 0));
    }

    if ((data?.length ?? 0) < pageSize) break;
  }

  return {
    ids: [...quantities.entries()].sort((first, second) => second[1] - first[1]).map(([id]) => id),
    available: true,
  };
}