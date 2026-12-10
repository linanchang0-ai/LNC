import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryProductList } from "@/components/category-product-list";
import { getCatalogCategories, getCatalogPopularProductIds, getCatalogProducts, toProductCardData } from "@/lib/catalog";
import { getRequestLocale } from "@/lib/server-locale";
import { translateText } from "@/lib/i18n";
import { normalizeRouteSlug } from "@/lib/text";
import { absoluteUrl, breadcrumbSchema, truncate } from "@/lib/seo";
import { sizedImage } from "@/lib/image";

type PageProps = { params: Promise<{ slug: string }> };

async function findCategory(slug: string) {
  const categories = await getCatalogCategories().catch(() => []);
  return categories.find((item) => normalizeRouteSlug(item.slug) === normalizeRouteSlug(slug));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [category, locale] = await Promise.all([findCategory(slug), getRequestLocale()]);
  if (!category) return { title: "Categoría no encontrada", robots: { index: false, follow: true } };

  const name = translateText(locale, category.name);
  const description = truncate(translateText(locale, category.label) || category.description || `Compra ${name} en LNC SPORTS con envío a todo México.`);
  const path = `/category/${category.slug}`;
  const socialTitle = `${name} | LNC SPORTS`;

  return {
    title: name,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: socialTitle,
      description,
      url: absoluteUrl(path),
      siteName: "LNC SPORTS",
      locale: "es_MX",
      ...(category.image ? { images: [{ url: category.image, alt: name }] } : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, ...(category.image ? { images: [category.image] } : {}) },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const [categories, locale] = await Promise.all([getCatalogCategories(), getRequestLocale()]);
  const category = categories.find((item) => normalizeRouteSlug(item.slug) === normalizeRouteSlug(resolvedParams.slug));
  if (!category) notFound();
  const translate = (text: string) => translateText(locale, text);

  const [products, popularity] = await Promise.all([getCatalogProducts(), getCatalogPopularProductIds()]);
  const categoryProducts = products.filter((product) => product.category === category.slug).map(toProductCardData);
  const structuredBreadcrumb = breadcrumbSchema([
    { name: "Inicio", path: "/" },
    { name: "Tienda", path: "/shop" },
    { name: translate(category.name), path: `/category/${category.slug}` },
  ]);

  return (
    <div className="container-shell" style={{ padding: "24px 0 40px" }}>
      <div className="page-hero">
        <h1>{translate(category.name)}</h1>
        <p>{translate(category.label)}</p>
      </div>

      {category.image ? <div className="category-card" style={{ marginBottom: 20 }}><img src={sizedImage(category.image, 1200, 72, "cover", 774)} alt={translate(category.name)} width={1200} height={774} style={{ height: "auto" }} loading="lazy" decoding="async" /></div> : null}

      <CategoryProductList products={categoryProducts} popularProductIds={popularity.ids} popularityAvailable={popularity.available} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredBreadcrumb) }} />
    </div>
  );
}
