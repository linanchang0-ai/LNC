import type { TeamFacets } from "@/lib/team-catalog";

/**
 * Resumen de datos reales del catálogo para una página de equipo o liga:
 * temporadas, tipos de equipación, tallas y rango de precios.
 * Es contenido propio por página (no plantilla vacía), útil para el usuario y para los buscadores.
 */
export function CatalogFacets({ facets, title }: { facets: TeamFacets; title: string }) {
  const hasData = facets.seasons.length > 0 || facets.kits.length > 0 || facets.sizes.length > 0;
  if (!hasData) return null;

  return (
    <section className="facets-block" aria-label={title}>
      {facets.seasons.length ? (
        <div className="facet-row">
          <h2 className="facet-heading">Temporadas disponibles</h2>
          <ul className="facet-list">
            {facets.seasons.slice(0, 12).map((season) => (
              <li key={season.label} className="facet-chip">
                {season.label}
                <span>{season.count}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {facets.kits.length ? (
        <div className="facet-row">
          <h2 className="facet-heading">Tipos de equipación</h2>
          <ul className="facet-list">
            {facets.kits.map((kit) => (
              <li key={kit.label} className="facet-chip">
                {kit.label}
                <span>{kit.count}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {facets.sizes.length ? (
        <div className="facet-row">
          <h2 className="facet-heading">Tallas disponibles</h2>
          <ul className="facet-list">
            {facets.sizes.map((size) => (
              <li key={size} className="facet-chip facet-chip-plain">
                {size}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
