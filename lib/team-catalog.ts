import { getCatalogProducts, toProductCardData } from "@/lib/catalog";
import type { Product, ProductCardData } from "@/data/products";
import { LEAGUES, TEAMS, matchTeamSlug, type League, type LeagueSlug, type Team } from "@/lib/teams";

export type TeamFacets = {
  seasons: { label: string; count: number }[];
  kits: { label: string; count: number }[];
  sizes: string[];
  priceFrom: number;
  priceTo: number;
};

export type TeamDirectoryEntry = {
  team: Team;
  count: number;
  priceFrom: number;
};

const SEASON_PATTERN = /(19|20)(\d{2})\s*[-/]\s*(\d{2})/;
const SINGLE_YEAR_PATTERN = /\b(19|20)(\d{2})\b/;

/** Detecta la temporada del nombre del producto: "2026-27" o, si solo hay un año, "2026". */
function detectSeason(name: string): string | null {
  const range = name.match(SEASON_PATTERN);
  if (range) {
    const startYear = Number(`${range[1]}${range[2]}`);
    const endYear = Number(range[3]);
    const expectedEnd = (startYear + 1) % 100;
    if (endYear === expectedEnd) return `${startYear}-${String(endYear).padStart(2, "0")}`;
    // Dato inconsistente en el catálogo (p. ej. "1993-19"): conservamos el año inicial.
    return String(startYear);
  }
  const single = name.match(SINGLE_YEAR_PATTERN);
  return single ? `${single[1]}${single[2]}` : null;
}

const KIT_RULES: { label: string; test: (normalized: string) => boolean }[] = [
  { label: "Retro", test: (name) => name.includes("retro") },
  { label: "Portero", test: (name) => name.includes("portero") },
  { label: "Mujer", test: (name) => name.includes("mujer") },
  { label: "Manga larga", test: (name) => name.includes("manga larga") },
  { label: "Visitante", test: (name) => name.includes("visitante") },
  { label: "Segunda equipación", test: (name) => name.includes("segunda alternativa") || name.includes("tercera alternativa") },
  { label: "Local", test: (name) => name.includes("local") },
  { label: "Aficionado", test: (name) => name.includes("aficionado") },
  { label: "Casual", test: (name) => name.includes("casual") || name.includes("chaqueta") },
];

function normalizeKitName(name: string): string {
  return (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/（[^）]*）/g, " ");
}

/** Ordena tallas de la más chica a la más grande (S, M, L, XL, 2XL…). */
function sortSizes(sizes: string[]): string[] {
  const weight = (size: string) => {
    const normalized = size.toUpperCase().replace(/\s/g, "");
    const numeric = normalized.match(/^(\d)XL$/);
    if (numeric) return 10 + Number(numeric[1]);
    if (normalized === "XL") return 10;
    if (normalized === "L") return 8;
    if (normalized === "M") return 6;
    if (normalized === "S") return 4;
    if (normalized === "XS") return 2;
    const rangeStart = normalized.match(/^S-(\d)XL$/);
    if (rangeStart) return 20 + Number(rangeStart[1]);
    return 30;
  };
  return [...new Set(sizes)].sort((a, b) => weight(a) - weight(b));
}

export function buildTeamFacets(products: Product[]): TeamFacets {
  const seasonCounts = new Map<string, number>();
  const kitCounts = new Map<string, number>();
  const sizes = new Set<string>();
  let priceFrom = Number.POSITIVE_INFINITY;
  let priceTo = 0;

  for (const product of products) {
    const season = detectSeason(product.name);
    if (season) seasonCounts.set(season, (seasonCounts.get(season) ?? 0) + 1);
    const kitName = normalizeKitName(product.name);
    for (const rule of KIT_RULES) {
      if (rule.test(kitName)) {
        kitCounts.set(rule.label, (kitCounts.get(rule.label) ?? 0) + 1);
        break;
      }
    }
    for (const size of product.sizes ?? []) sizes.add(size);
    for (const list of Object.values(product.colorSizes ?? {})) for (const size of list) sizes.add(size);
    if (Number.isFinite(product.price) && product.price > 0) {
      priceFrom = Math.min(priceFrom, product.price);
      priceTo = Math.max(priceTo, product.price);
    }
  }

  return {
    seasons: [...seasonCounts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => Number(b.label.slice(0, 4)) - Number(a.label.slice(0, 4))),
    kits: [...kitCounts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
    sizes: sortSizes([...sizes]),
    priceFrom: Number.isFinite(priceFrom) ? priceFrom : 0,
    priceTo,
  };
}

/** Directorio completo: equipos con al menos un producto publicado. */
export async function getTeamDirectory(): Promise<TeamDirectoryEntry[]> {
  const products = await getCatalogProducts().catch(() => [] as Product[]);
  const grouped = new Map<string, Product[]>();
  for (const product of products) {
    const slug = matchTeamSlug(product.name);
    if (!slug) continue;
    const bucket = grouped.get(slug);
    if (bucket) bucket.push(product);
    else grouped.set(slug, [product]);
  }

  const entries: TeamDirectoryEntry[] = [];
  for (const team of TEAMS) {
    const items = grouped.get(team.slug);
    if (!items?.length) continue;
    const priceFrom = items.reduce((min, product) => (product.price > 0 && product.price < min ? product.price : min), Number.POSITIVE_INFINITY);
    entries.push({ team, count: items.length, priceFrom: Number.isFinite(priceFrom) ? priceFrom : 0 });
  }
  return entries.sort((a, b) => b.count - a.count);
}

export type TeamPageData = {
  team: Team;
  products: Product[];
  cards: ProductCardData[];
  facets: TeamFacets;
  siblings: TeamDirectoryEntry[];
};

export async function getTeamPageData(slug: string): Promise<TeamPageData | null> {
  const directory = await getTeamDirectory();
  const entry = directory.find((item) => item.team.slug === slug);
  if (!entry) return null;

  const all = await getCatalogProducts();
  const products = all.filter((product) => matchTeamSlug(product.name) === slug);
  const siblings = directory.filter((item) => item.team.league === entry.team.league && item.team.slug !== slug);
  return {
    team: entry.team,
    products,
    cards: products.map(toProductCardData),
    facets: buildTeamFacets(products),
    siblings,
  };
}

export type LeaguePageData = {
  league: League;
  entries: TeamDirectoryEntry[];
  products: Product[];
  cards: ProductCardData[];
  facets: TeamFacets;
};

export async function getLeaguePageData(slug: LeagueSlug): Promise<LeaguePageData | null> {
  const league = LEAGUES.find((item) => item.slug === slug);
  if (!league) return null;

  const all = await getCatalogProducts().catch(() => [] as Product[]);
  const directory = await getTeamDirectory();
  const entries = directory.filter((item) => item.team.league === slug);
  if (!entries.length) return null;

  const teamSlugs = new Set(entries.map((item) => item.team.slug));
  const products = all.filter((product) => {
    const teamSlug = matchTeamSlug(product.name);
    return teamSlug ? teamSlugs.has(teamSlug) : false;
  });

  return {
    league,
    entries,
    products,
    cards: products.map(toProductCardData),
    facets: buildTeamFacets(products),
  };
}

export type LeagueOverview = {
  league: League;
  teamCount: number;
  productCount: number;
};

export async function getLeagueOverview(): Promise<LeagueOverview[]> {
  const directory = await getTeamDirectory();
  return LEAGUES.map((league) => {
    const teams = directory.filter((item) => item.team.league === league.slug);
    return {
      league,
      teamCount: teams.length,
      productCount: teams.reduce((total, item) => total + item.count, 0),
    };
  }).filter((entry) => entry.teamCount > 0);
}
