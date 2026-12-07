import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CatalogFacets } from "@/components/catalog-facets";
import { CategoryProductList } from "@/components/category-product-list";
import { formatPrice } from "@/data/products";
import { getCatalogPopularProductIds } from "@/lib/catalog";
import { absoluteUrl, breadcrumbSchema, DEFAULT_OG_IMAGE, itemListSchema, productSeoTitle, truncate } from "@/lib/seo";
import { getLeaguePageData } from "@/lib/team-catalog";
import { leaguePath, teamPath, type LeagueSlug } from "@/lib/teams";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getLeaguePageData(slug as LeagueSlug).catch(() => null);
  if (!data) return { title: "Liga no encontrada", robots: { index: false, follow: true } };

  const { league, entries, products, facets } = data;
  const path = leaguePath(league.slug);
  const title = league.h1;
  const description = truncate(
    `${league.h1}: ${products.length} modelos de ${entries.length} equipos, edición jugador, desde ${formatPrice(facets.priceFrom)}. Tallas S a 4XL y envío con seguimiento a todo México.`
  );
  const image = products[0]?.image || DEFAULT_OG_IMAGE;
  const socialTitle = `${title} | LNC SPORTS`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title: socialTitle,
      description,
      url: absoluteUrl(path),
      siteName: "LNC SPORTS",
      locale: "es_MX",
      images: [{ url: image, alt: title }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}

export default async function LeaguePage({ params }: PageProps) {
  const { slug } = await params;
  const [data, popularity] = await Promise.all([
    getLeaguePageData(slug as LeagueSlug),
    getCatalogPopularProductIds().catch(() => ({ ids: [] as string[], available: false })),
  ]);
  if (!data) notFound();

  const { league, entries, products, cards, facets } = data;
  const path = leaguePath(league.slug);
  const crumbs = [
    { name: "Inicio", path: "/" },
    { name: "Ligas", path: "/ligas" },
    { name: league.name, path },
  ];

  const structuredBreadcrumb = breadcrumbSchema(crumbs);
  const structuredItemList = itemListSchema({
    name: league.h1,
    path,
    items: products.map((product) => ({ name: productSeoTitle(product.name), path: `/products/${product.slug}` })),
  });

  return (
    <div className="container-shell team-page">
      <Breadcrumbs items={crumbs} />

      <header className="page-hero team-hero">
        <span className="eyebrow subdued">
          {league.country} · {entries.length} equipos
        </span>
        <h1>{league.h1}</h1>
        <p>{league.intro}</p>
        <ul className="team-facts">
          <li>
            <strong>{products.length}</strong>
            <span>modelos</span>
          </li>
          <li>
            <strong>{entries.length}</strong>
            <span>equipos</span>
          </li>
          <li>
            <strong>{formatPrice(facets.priceFrom)}</strong>
            <span>desde</span>
          </li>
          <li>
            <strong>9–15 días</strong>
            <span>entrega</span>
          </li>
        </ul>
      </header>

      <section className="team-index" aria-label={`Equipos de ${league.name}`}>
        <h2 className="section-title">Equipos de {league.name}</h2>
        <ul className="link-grid">
          {entries.map((entry) => (
            <li key={entry.team.slug}>
              <Link href={teamPath(entry.team.slug)}>
                {entry.team.name}
                <span>{entry.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CatalogFacets facets={facets} title={`Datos del catálogo de ${league.name}`} />

      <CategoryProductList products={cards} popularProductIds={popularity.ids} popularityAvailable={popularity.available} />

      <p className="team-related-more">
        <Link href="/ligas">Todas las ligas</Link> · <Link href="/equipos">Todos los equipos</Link> · <Link href="/shop">Tienda completa</Link>
      </p>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredBreadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredItemList) }} />
    </div>
  );
}
