import type { MetadataRoute } from "next";
import { getCatalogCategories, getCatalogProducts } from "@/lib/catalog";
import { getTeamDirectory } from "@/lib/team-catalog";
import { LEAGUES, leaguePath, teamPath } from "@/lib/teams";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const configuredUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  const baseUrl = configuredUrl.origin;
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/equipos`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/ligas`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/shipping`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/returns-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/payments`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${baseUrl}/cookies`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const [products, categories] = await Promise.all([getCatalogProducts(), getCatalogCategories()]);

    const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
      url: `${baseUrl}/products/${encodeURI(product.slug)}`,
      lastModified: product.createdAt ? new Date(product.createdAt) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
      url: `${baseUrl}/category/${encodeURI(category.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    // Páginas de equipo y liga: solo las que tienen catálogo suficiente para indexarse.
    let teamEntries: MetadataRoute.Sitemap = [];
    let leagueEntries: MetadataRoute.Sitemap = [];
    try {
      const directory = await getTeamDirectory();
      const indexable = directory.filter((entry) => entry.count >= 3);
      teamEntries = indexable.map((entry) => ({
        url: `${baseUrl}${teamPath(entry.team.slug)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.75,
      }));
      const leagueSlugs = new Set(indexable.map((entry) => entry.team.league));
      leagueEntries = LEAGUES.filter((league) => leagueSlugs.has(league.slug)).map((league) => ({
        url: `${baseUrl}${leaguePath(league.slug)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));
    } catch (error) {
      console.error("sitemap: 球队目录读取失败，跳过球队与联赛页面", error);
    }

    return [...staticEntries, ...leagueEntries, ...categoryEntries, ...teamEntries, ...productEntries];
  } catch (error) {
    console.error("sitemap: 商品目录读取失败，仅输出静态页面", error);
    return staticEntries;
  }
}
