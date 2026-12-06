"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { categories as fallbackCategories, type Category, type ProductCardData } from "@/data/products";
import { ProductCard } from "@/components/product-card";
import { useI18n } from "@/components/locale-provider";

const ALL = "all";
const PAGE_SIZE = 24;

type CardsResponse = {
  items?: ProductCardData[];
  total?: number;
  page?: number;
  pageSize?: number;
  hasMore?: boolean;
};

function buildQuery(next: { category: string; price: string; sort: string }) {
  const params = new URLSearchParams();
  if (next.category !== ALL) params.set("category", next.category);
  if (next.price !== ALL) params.set("price", next.price);
  if (next.sort !== "featured") params.set("sort", next.sort);
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

function buildCardsUrl(options: { page: number; category: string; price: string; sort: string }) {
  const params = new URLSearchParams({ page: String(options.page), pageSize: String(PAGE_SIZE) });
  if (options.category !== ALL) params.set("category", options.category);
  if (options.price !== ALL) params.set("price", options.price);
  if (options.sort !== "featured") params.set("sort", options.sort);
  return `/api/products/cards?${params.toString()}`;
}

function dedupeCards(list: ProductCardData[]): ProductCardData[] {
  const seen = new Set<string>();
  const result: ProductCardData[] = [];
  for (const item of list) {
    const key = String(item.databaseId ?? item.id);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

async function requestCards(url: string): Promise<{ items: ProductCardData[]; total: number; hasMore: boolean }> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Product list request failed: ${response.status}`);
  const data = await response.json() as CardsResponse;
  if (!Array.isArray(data.items)) throw new Error("Product list response is invalid.");
  return {
    items: data.items,
    total: Number(data.total ?? data.items.length),
    hasMore: Boolean(data.hasMore),
  };
}

function ShopContent() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<ProductCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [categories, setCategories] = useState<Category[]>(fallbackCategories);
  const requestRef = useRef(0);

  const category = searchParams.get("category") || ALL;
  const price = searchParams.get("price") || ALL;
  const sort = searchParams.get("sort") || "featured";
  const hasActiveFilters = category !== ALL || price !== ALL;

  useEffect(() => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setLoading(true);
    setLoadFailed(false);
    setMoreFailed(false);
    setLoadingMore(false);
    setItems([]);
    setTotal(0);
    setHasMore(false);
    setPage(1);

    requestCards(buildCardsUrl({ page: 1, category, price, sort }))
      .then((result) => {
        if (requestRef.current !== requestId) return;
        setItems(dedupeCards(result.items));
        setTotal(result.total);
        setHasMore(result.hasMore);
      })
      .catch((error: unknown) => {
        if (requestRef.current !== requestId) return;
        console.error("Could not load shop products:", error);
        setLoadFailed(true);
      })
      .finally(() => {
        if (requestRef.current === requestId) setLoading(false);
      });
  }, [category, price, sort, reloadToken]);

  useEffect(() => {
    fetch("/api/categories").then(async (response) => {
      const data = await response.json() as { items?: Category[] };
      if (response.ok && data.items) setCategories(data.items);
    }).catch(() => undefined);
  }, []);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    const requestId = requestRef.current;
    setLoadingMore(true);
    setMoreFailed(false);
    try {
      const result = await requestCards(buildCardsUrl({ page: page + 1, category, price, sort }));
      if (requestRef.current !== requestId) return;
      setItems((current) => dedupeCards([...current, ...result.items]));
      setTotal(result.total);
      setPage(page + 1);
      setHasMore(result.hasMore);
    } catch (error: unknown) {
      if (requestRef.current !== requestId) return;
      console.error("Could not load more shop products:", error);
      setMoreFailed(true);
    } finally {
      if (requestRef.current === requestId) setLoadingMore(false);
    }
  }, [category, price, sort, page, hasMore, loading, loadingMore]);

  const updateFilters = (next: Partial<{ category: string; price: string; sort: string }>) => {
    const merged = { category, price, sort, ...next };
    router.replace(buildQuery(merged), { scroll: false });
  };

  return (
    <div className="container-shell" style={{ padding: "24px 0 40px" }}>
      <div className="page-hero">
        <h1>{t("Tienda")}</h1>
        <p>{t("Camisetas de fútbol para hinchas: ediciones local y visitante, varias tallas y colores, listas para tu próximo partido.")}</p>
      </div>

      <div className="shop-toolbar">
        <div className="shop-filters" aria-label={t("Filtros de productos")}>
          <label>{t("Categoría")}<select value={category} onChange={(event) => updateFilters({ category: event.target.value })}><option value={ALL}>{t("Todas las categorías")}</option>{categories.map((item) => <option key={item.slug} value={item.slug}>{t(item.name)}</option>)}</select></label>
          <label>{t("Precio")}<select value={price} onChange={(event) => updateFilters({ price: event.target.value })}><option value={ALL}>{t("Todos los precios")}</option><option value="under-2000">{t("Menos de MXN 2,000")}</option><option value="2000-5000">{t("MXN 2,000–5,000")}</option><option value="over-5000">{t("Más de MXN 5,000")}</option></select></label>
        </div>
        <label className="sort-control">{t("Ordenar por")}<select value={sort} onChange={(event) => updateFilters({ sort: event.target.value })}><option value="featured">{t("Destacados")}</option><option value="newest">{t("Más recientes")}</option><option value="price-low">{t("Precio: menor a mayor")}</option><option value="price-high">{t("Precio: mayor a menor")}</option></select></label>
      </div>

      <div className="product-grid">
        {items.map((product) => <ProductCard key={product.databaseId ?? product.id} product={product} />)}
      </div>

      {loading ? <p className="muted" role="status">{t("Cargando productos...")}</p> : null}

      {!loading && loadFailed ? (
        <div className="error-box" role="alert">
          <p>{t("No pudimos cargar los productos. Inténtalo de nuevo más tarde.")}</p>
          <button className="ghost-button" type="button" onClick={() => setReloadToken((token) => token + 1)}>{t("Reintentar")}</button>
        </div>
      ) : null}

      {!loading && !loadFailed && items.length > 0 && hasMore ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginTop: 24 }}>
          <button className="ghost-button" type="button" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? t("Cargando más productos...") : t("Cargar más productos")}
          </button>
          <p className="muted" role="status">{`${items.length} / ${total}`}</p>
          {moreFailed ? <p className="muted" role="alert">{t("No pudimos cargar más productos. Inténtalo de nuevo.")}</p> : null}
        </div>
      ) : null}

      {!loading && !loadFailed && items.length === 0 ? (
        <div className="empty-state">
          <p className="muted">
            {hasActiveFilters
              ? t("No encontramos productos con estos filtros. Prueba otra selección.")
              : t("Estamos preparando nuestro catálogo. Si buscas algo en particular, estamos aquí para ayudarte.")}
          </p>
          {hasActiveFilters ? null : <Link href="/contact" className="ghost-button">{t("Contactar al equipo")}</Link>}
        </div>
      ) : null}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={null}>
      <ShopContent />
    </Suspense>
  );
}
