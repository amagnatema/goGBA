import { routing } from "@/i18n/routing";
import { games, getGamePath } from "@/lib/games";
import { getLocalizedPath, staticSeoPaths } from "@/lib/seo";

type SitemapEntry = {
  path: string;
  locale: string;
  lastModified: string;
  changeFrequency: "daily" | "weekly";
  priority: number;
};

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function renderUrl(entry: SitemapEntry) {
  const alternateLinks = routing.locales
    .map((locale) => {
      const href = getLocalizedPath(entry.path, locale);

      return `    <xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(href)}" />`;
    })
    .join("\n");
  const xDefaultHref = getLocalizedPath(entry.path, routing.defaultLocale);

  return [
    "  <url>",
    `    <loc>${escapeXml(getLocalizedPath(entry.path, entry.locale))}</loc>`,
    `    <lastmod>${entry.lastModified}</lastmod>`,
    `    <changefreq>${entry.changeFrequency}</changefreq>`,
    `    <priority>${entry.priority.toFixed(1)}</priority>`,
    alternateLinks,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(xDefaultHref)}" />`,
    "  </url>",
  ].join("\n");
}

export function GET() {
  const lastModified = new Date().toISOString();
  const paths = [...staticSeoPaths, ...games.map((game) => getGamePath(game.slug))];
  const entries = routing.locales.flatMap((locale) =>
    paths.map((path) => {
      const isHome = path === "/";
      const isGame = path.startsWith("/games/");

      return {
        path,
        locale,
        lastModified,
        changeFrequency: isHome ? "daily" : "weekly",
        priority: isHome ? 1 : isGame ? 0.8 : 0.7,
      } satisfies SitemapEntry;
    }),
  );
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    entries.map(renderUrl).join("\n"),
    "</urlset>",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
