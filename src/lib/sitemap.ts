import { routing } from "@/i18n/routing";
import { getGamePath } from "@/lib/games";
import { getTopGames } from "@/lib/repositories/game.repository";
import { getLocalizedPath, siteConfig, staticSeoPaths } from "@/lib/seo";

type SitemapEntry = {
  path: string;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
};

const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>';
const SITEMAP_NAMESPACE = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
const CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800";

export const sitemapHeaders = {
  "Content-Type": "application/xml; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": CACHE_CONTROL,
} as const;

export function buildSitemapIndexXml() {
  const lastModified = getLastModified();
  const sitemapPaths = ["/sitemaps/pages.xml", "/sitemaps/games.xml"];
  const sitemaps = sitemapPaths
    .map(
      (path) => `<sitemap>
<loc>${escapeXml(`${siteConfig.url}${path}`)}</loc>
<lastmod>${lastModified}</lastmod>
</sitemap>`,
    )
    .join("\n");

  return `${XML_DECLARATION}
<sitemapindex ${SITEMAP_NAMESPACE}>
${sitemaps}
</sitemapindex>`;
}

export function buildPagesSitemapXml() {
  return buildUrlSetXml(getStaticPageEntries());
}

export async function buildRootSitemapXml() {
  const games = await getTopGames(100);
  const gameEntries = games.map((game) => ({
    path: getGamePath(game.slug),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return buildUrlSetXml([...getStaticPageEntries(), ...gameEntries]);
}

export async function buildGamesSitemapXml() {
  const games = await getTopGames(100);

  return buildUrlSetXml(
    games.map((game) => ({
      path: getGamePath(game.slug),
      changeFrequency: "weekly",
      priority: 0.8,
    })),
  );
}

export function buildBlogSitemapXml() {
  return buildUrlSetXml([]);
}

function getStaticPageEntries(): SitemapEntry[] {
  return staticSeoPaths.map((path) => ({
    path,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}

function buildUrlSetXml(entries: SitemapEntry[]) {
  const lastModified = getLastModified();
  const urls = routing.locales
    .flatMap((locale) =>
      entries.map((entry) => {
        const loc = getLocalizedPath(entry.path, locale);

        return `<url>
<loc>${escapeXml(loc)}</loc>
<lastmod>${lastModified}</lastmod>
<changefreq>${entry.changeFrequency}</changefreq>
<priority>${entry.priority}</priority>
</url>`;
      }),
    )
    .join("\n");

  return `${XML_DECLARATION}
<urlset ${SITEMAP_NAMESPACE}>
${urls}
</urlset>`;
}

function getLastModified() {
  const today = new Date().toISOString().slice(0, 10);

  return `${today}T00:00:00.000Z`;
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
