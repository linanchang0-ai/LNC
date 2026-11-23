import { NextResponse } from "next/server";
import type { ProductCardData } from "@/data/products";
import { getCatalogProducts } from "@/lib/catalog";

export async function GET() {
  const products = await getCatalogProducts({ fresh: true });
  const items: ProductCardData[] = products.map((product) => ({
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
    translations: product.translations && {
      en: product.translations.en && { name: product.translations.en.name, shortDescription: product.translations.en.shortDescription },
      zh: product.translations.zh && { name: product.translations.zh.name, shortDescription: product.translations.zh.shortDescription },
    },
    sizes: product.sizes,
    image: product.image,
    stock: product.stock,
    featured: product.featured,
  }));
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
