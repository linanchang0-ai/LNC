import { NextResponse } from "next/server";
import {
  DEFAULT_CATALOG_PAGE_SIZE,
  getCatalogProductCards,
  type CatalogCardQuery,
  type CatalogPriceFilter,
  type CatalogSort,
} from "@/lib/catalog";

const PRICE_FILTERS: CatalogPriceFilter[] = ["under-2000", "2000-5000", "over-5000"];
const SORT_OPTIONS: CatalogSort[] = ["featured", "newest", "price-low", "price-high"];

function readPositiveNumber(params: URLSearchParams, key: string, fallback: number): number {
  const raw = params.get(key);
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const price = params.get("price");
  const sort = params.get("sort");

  const query: CatalogCardQuery = {
    page: readPositiveNumber(params, "page", 1),
    pageSize: readPositiveNumber(params, "pageSize", DEFAULT_CATALOG_PAGE_SIZE),
    category: params.get("category")?.trim().slice(0, 80) || null,
    price: PRICE_FILTERS.includes(price as CatalogPriceFilter) ? price as CatalogPriceFilter : null,
    sort: SORT_OPTIONS.includes(sort as CatalogSort) ? sort as CatalogSort : "featured",
  };

  const result = await getCatalogProductCards(query);
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
