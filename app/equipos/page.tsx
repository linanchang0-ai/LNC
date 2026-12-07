import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { absoluteUrl, breadcrumbSchema, itemListSchema, staticPageMetadata } from "@/lib/seo";
import { getTeamDirectory } from "@/lib/team-catalog";
import { LEAGUES, leaguePath, teamPath } from "@/lib/teams";

export const metadata: Metadata = staticPageMetadata({
  title: "Todos los equipos de fútbol",
  description:
    "Listado completo de equipos con camisetas disponibles en LNC SPORTS: Liga MX, LaLiga, Premier League, Serie A, Bundesliga, Ligue 1, selecciones nacionales y clubes internacionales.",
  path: "/equipos",
});

export const revalidate = 1800;

export default async function TeamsHubPage() {
  const directory = await getTeamDirectory();
  const groups = LEAGUES.map((league) => ({
    league,
    entries: directory.filter((entry) => entry.team.league === league.slug),
  })).filter((group) => group.entries.length > 0);

  const crumbs = [
    { name: "Inicio", path: "/" },
    { name: "Equipos", path: "/equipos" },
  ];

  return (
    <div className="container-shell team-page">
      <Breadcrumbs items={crumbs} />

      <header className="page-hero team-hero">
        <span className="eyebrow subdued">Catálogo por equipo</span>
        <h1>Camisetas por equipo</h1>
        <p>
          Elige tu equipo y ve todas sus camisetas disponibles: local, visitante, alternativas y retro. Hay {directory.length} equipos con stock
          publicado, entre clubes de la Liga MX, las grandes ligas europeas, selecciones nacionales y clubes de Sudamérica, Asia y la MLS.
        </p>
      </header>

      {groups.map((group) => (
        <section className="team-index" key={group.league.slug} aria-label={`Equipos de ${group.league.name}`}>
          <div className="team-index-head">
            <h2 className="section-title">{group.league.name}</h2>
            <Link href={leaguePath(group.league.slug)}>Ver liga completa</Link>
          </div>
          <ul className="link-grid">
            {group.entries.map((entry) => (
              <li key={entry.team.slug}>
                <Link href={teamPath(entry.team.slug)}>
                  {entry.team.name}
                  <span>{entry.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="team-related-more">
        <Link href="/ligas">Ver por liga</Link> · <Link href="/shop">Tienda completa</Link>
      </p>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            itemListSchema({
              name: "Camisetas por equipo",
              path: "/equipos",
              items: directory.map((entry) => ({ name: entry.team.name, path: teamPath(entry.team.slug) })),
            })
          ),
        }}
      />
    </div>
  );
}
