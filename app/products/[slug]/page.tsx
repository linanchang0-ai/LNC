import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalogCategories, getCatalogProductBySlug } from "@/lib/catalog";
import { leagueBySlug, matchTeamSlug, teamBySlug, teamPath } from "@/lib/teams";
import { ProductDetail } from "@/components/product-detail";
import { getRequestLocale } from "@/lib/server-locale";
import { translateProductField, translateText } from "@/lib/i18n";
import { normalizeRouteSlug } from "@/lib/text";
import { absoluteUrl, breadcrumbSchema, DEFAULT_OG_IMAGE, productSchema, productSeoDescription, productSeoTitle } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

function decodeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [product, locale] = await Promise.all([getCatalogProductBySlug(decodeSlug(slug)), getRequestLocale()]);
  if (!product) {
    return { title: "Producto no encontrado | LNC SPORTS", robots: { index: false, follow: true } };
  }

  const seoTitle = productSeoTitle(translateProductField(locale, product.translations, "name", product.name));
  const description = productSeoDescription({
    title: seoTitle,
    color: product.colors?.[0] ?? null,
    sizes: product.sizes,
    price: product.price,
    stock: product.stock,
  });
  const path = `/products/${product.slug}`;
  const image = product.image || product.gallery?.[0] || DEFAULT_OG_IMAGE;
  const socialTitle = `${seoTitle} | LNC SPORTS`;

  return {
    title: seoTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: socialTitle,
      description,
      url: absoluteUrl(path),
      siteName: "LNC SPORTS",
      locale: "es_MX",
      images: [{ url: image, alt: seoTitle }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getCatalogProductBySlug(decodeSlug(slug));
  if (!product) notFound();

  const [locale, categories] = await Promise.all([
    getRequestLocale(),
    getCatalogCategories().catch(() => []),
  ]);

  const displayName = translateProductField(locale, product.translations, "name", product.name);
  const description = translateProductField(locale, product.translations, "description", product.description);
  const category = categories.find((item) => normalizeRouteSlug(item.slug) === normalizeRouteSlug(product.category));

  const structuredProduct = productSchema({
    product,
    displayName,
    description: description || product.shortDescription || product.name,
    slug: product.slug,
  });

  // Equipo al que pertenece la camiseta (solo si el nombre lo identifica sin ambigüedad).
  const teamSlug = matchTeamSlug(product.name);
  const team = teamSlug ? teamBySlug(teamSlug) : undefined;
  const teamLeague = team ? leagueBySlug(team.league) : undefined;

  const structuredBreadcrumb = breadcrumbSchema([
    { name: "Inicio", path: "/" },
    { name: "Tienda", path: "/shop" },
    ...(category ? [{ name: translateText(locale, category.name), path: `/category/${category.slug}` }] : []),
    ...(team ? [{ name: team.name, path: teamPath(team.slug) }] : []),
    { name: productSeoTitle(displayName), path: `/products/${product.slug}` },
  ]);

  return (
    <>
      <ProductDetail product={product} slug={product.slug} />
      {team ? (
        <div className="container-shell">
          <div className="product-team-link">
            ¿Buscas más modelos de {team.name}?{" "}
            <Link href={teamPath(team.slug)}>Ver todas las camisetas de {team.name}</Link>
            {teamLeague ? (
              <>
                {" "}· <Link href={`/liga/${teamLeague.slug}`}>{teamLeague.name}</Link>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredProduct) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredBreadcrumb) }} />
    </>
  );
}
