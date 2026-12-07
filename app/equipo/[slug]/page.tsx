import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CatalogFacets } from "@/components/catalog-facets";
import { CategoryProductList } from "@/components/category-product-list";
import { formatPrice } from "@/data/products";
import { getCatalogPopularProductIds } from "@/lib/catalog";
import { absoluteUrl, breadcrumbSchema, DEFAULT_OG_IMAGE, faqSchema, itemListSchema, productSeoTitle, truncate } from "@/lib/seo";
import { getTeamPageData } from "@/lib/team-catalog";
import { leagueBySlug, leaguePath, teamColorsText, teamIntro, teamPath } from "@/lib/teams";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getTeamPageData(slug).catch(() => null);
  if (!data) return { title: "Equipo no encontrado", robots: { index: false, follow: true } };

  const { team, products, facets } = data;
  const league = leagueBySlug(team.league);
  const count = products.length;
  const path = teamPath(team.slug);
  const colors = teamColorsText(team);
  const title = `Camisetas de ${team.name}`;
  const sizeRange = facets.sizes.length > 1 ? `${facets.sizes[0]} a ${facets.sizes[facets.sizes.length - 1]}` : "S a 4XL";
  const description = truncate(
    `Camisetas de ${team.name} edición jugador${colors ? ` ${colors}` : ""}: ${count} ${count === 1 ? "modelo" : "modelos"} desde ${formatPrice(facets.priceFrom)}. Tallas ${sizeRange}. Envío a todo México en 9–15 días.`,
    165
  );
  const image = products[0]?.image || DEFAULT_OG_IMAGE;
  const socialTitle = `${title} | LNC SPORTS`;

  return {
    title,
    description,
    alternates: { canonical: path },
    // Páginas con muy pocos modelos no aportan valor propio: se dejan rastreables pero fuera del índice.
    ...(count < 3 ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website",
      title: socialTitle,
      description,
      url: absoluteUrl(path),
      siteName: "LNC SPORTS",
      locale: "es_MX",
      images: [{ url: image, alt: `Camisetas de ${team.name}` }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
    other: { "article:section": league?.name ?? "Fútbol" },
  };
}

export default async function TeamPage({ params }: PageProps) {
  const { slug } = await params;
  const [data, popularity] = await Promise.all([getTeamPageData(slug), getCatalogPopularProductIds().catch(() => ({ ids: [] as string[], available: false }))]);
  if (!data) notFound();

  const { team, products, cards, facets, siblings } = data;
  const league = leagueBySlug(team.league);
  const count = products.length;
  const path = teamPath(team.slug);

  const crumbs = [
    { name: "Inicio", path: "/" },
    { name: "Equipos", path: "/equipos" },
    ...(league ? [{ name: league.name, path: leaguePath(league.slug) }] : []),
    { name: team.name, path },
  ];

  const faq = [
    {
      question: `¿Cuánto cuesta una camiseta de ${team.name}?`,
      answer: `Los modelos de ${team.name} en LNC SPORTS van de ${formatPrice(facets.priceFrom)} a ${formatPrice(facets.priceTo)} MXN. Todas son edición jugador y el precio incluye la camiseta; el envío cuesta MXN 150 y es gratis en pedidos desde MXN 1,500.`,
    },
    {
      question: `¿Qué tallas hay disponibles de ${team.name}?`,
      answer: facets.sizes.length
        ? `Tenemos tallas ${facets.sizes.join(", ")}. Antes de comprar compara tu medida de pecho con la guía de tallas de cada producto; si tienes dudas, escríbenos por WhatsApp y te ayudamos a elegir.`
        : `Cada producto indica las tallas disponibles en su ficha. Si tienes dudas, escríbenos por WhatsApp y te ayudamos a elegir la correcta.`,
    },
    {
      question: `¿Cuánto tarda el envío de una camiseta de ${team.name}?`,
      answer: `Preparamos el pedido en 1 a 3 días hábiles y la entrega estimada es de 9 a 15 días con número de seguimiento a cualquier estado de México.`,
    },
    {
      question: `¿Las camisetas de ${team.name} son de la temporada actual?`,
      answer: `Sí. El catálogo incluye la temporada en curso y también ediciones retro y de aniversario. Cada tarjeta indica temporada, tipo de equipación y color para que elijas el modelo exacto.`,
    },
  ];

  const structuredBreadcrumb = breadcrumbSchema(crumbs);
  const structuredItemList = itemListSchema({
    name: `Camisetas de ${team.name}`,
    path,
    items: products.map((product) => ({ name: productSeoTitle(product.name), path: `/products/${product.slug}` })),
  });
  const structuredFaq = faqSchema(faq);

  return (
    <div className="container-shell team-page">
      <Breadcrumbs items={crumbs} />

      <header className="page-hero team-hero">
        <span className="eyebrow subdued">
          {league ? league.name : "Fútbol"} · {team.country}
        </span>
        <h1>Camisetas de {team.name}</h1>
        <p>{teamIntro(team, count, facets.sizes)}</p>
        <ul className="team-facts">
          <li>
            <strong>{count}</strong>
            <span>{count === 1 ? "modelo" : "modelos"}</span>
          </li>
          <li>
            <strong>{formatPrice(facets.priceFrom)}</strong>
            <span>desde</span>
          </li>
          <li>
            <strong>{facets.sizes.length ? `${facets.sizes[0]}–${facets.sizes[facets.sizes.length - 1]}` : "S–4XL"}</strong>
            <span>tallas</span>
          </li>
          <li>
            <strong>9–15 días</strong>
            <span>entrega</span>
          </li>
        </ul>
      </header>

      <CatalogFacets facets={facets} title={`Datos del catálogo de ${team.name}`} />

      <CategoryProductList products={cards} popularProductIds={popularity.ids} popularityAvailable={popularity.available} />

      <section className="team-faq" aria-label={`Preguntas frecuentes sobre camisetas de ${team.name}`}>
        <h2 className="section-title">Preguntas frecuentes</h2>
        <dl>
          {faq.map((item) => (
            <div key={item.question}>
              <dt>{item.question}</dt>
              <dd>{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {siblings.length ? (
        <section className="team-related" aria-label={`Otros equipos de ${league?.name ?? "la liga"}`}>
          <h2 className="section-title">Más camisetas de {league?.name ?? "la liga"}</h2>
          <ul className="link-grid">
            {siblings.map((entry) => (
              <li key={entry.team.slug}>
                <Link href={teamPath(entry.team.slug)}>
                  {entry.team.name}
                  <span>{entry.count}</span>
                </Link>
              </li>
            ))}
          </ul>
          {league ? (
            <p className="team-related-more">
              <Link href={leaguePath(league.slug)}>Ver todas las camisetas de {league.name}</Link> · <Link href="/equipos">Todos los equipos</Link>
            </p>
          ) : null}
        </section>
      ) : null}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredBreadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredItemList) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredFaq) }} />
    </div>
  );
}
