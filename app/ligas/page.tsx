import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { absoluteUrl, breadcrumbSchema, staticPageMetadata } from "@/lib/seo";
import { getLeagueOverview, getTeamDirectory } from "@/lib/team-catalog";
import { leaguePath, teamPath } from "@/lib/teams";

export const metadata: Metadata = staticPageMetadata({
  title: "Ligas y selecciones",
  description:
    "Camisetas de fútbol organizadas por liga: Liga MX, LaLiga, Premier League, Serie A, Bundesliga, Ligue 1, selecciones nacionales y clubes internacionales.",
  path: "/ligas",
});

export const revalidate = 1800;

export default async function LeaguesHubPage() {
  const [overview, directory] = await Promise.all([getLeagueOverview(), getTeamDirectory()]);
  const crumbs = [
    { name: "Inicio", path: "/" },
    { name: "Ligas", path: "/ligas" },
  ];

  return (
    <div className="container-shell team-page">
      <Breadcrumbs items={crumbs} />

      <header className="page-hero team-hero">
        <span className="eyebrow subdued">Catálogo por competición</span>
        <h1>Camisetas por liga</h1>
        <p>
          Navega el catálogo por competición: las camisetas de la Liga MX, de las cinco grandes ligas europeas y de las selecciones nacionales, con
          modelos de local, visitante y retro en tallas S a 4XL.
        </p>
      </header>

      <div className="league-cards">
        {overview.map((entry) => {
          const topTeams = directory.filter((item) => item.team.league === entry.league.slug).slice(0, 6);
          return (
            <article className="league-card" key={entry.league.slug}>
              <span className="eyebrow subdued">{entry.league.country}</span>
              <h2>
                <Link href={leaguePath(entry.league.slug)}>{entry.league.name}</Link>
              </h2>
              <p>{entry.league.intro}</p>
              <p className="league-card-meta">
                {entry.teamCount} equipos · {entry.productCount} modelos
              </p>
              <ul className="league-card-teams">
                {topTeams.map((item) => (
                  <li key={item.team.slug}>
                    <Link href={teamPath(item.team.slug)}>{item.team.name}</Link>
                  </li>
                ))}
              </ul>
              <Link className="secondary-button" href={leaguePath(entry.league.slug)}>
                Ver camisetas
              </Link>
            </article>
          );
        })}
      </div>

      <p className="team-related-more">
        <Link href="/equipos">Ver todos los equipos</Link> · <Link href="/shop">Tienda completa</Link>
      </p>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs)) }} />
    </div>
  );
}
