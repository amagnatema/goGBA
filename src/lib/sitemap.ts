import { routing } from "@/i18n/routing";
import { games, getGamePath } from "@/lib/games";
import { getLocalizedPath, siteConfig, staticSeoPaths } from "@/lib/seo";

type SitemapEntry = {
  path: string;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
};

const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>';
const XML_STYLESHEET = '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>';
const SITEMAP_NAMESPACE = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
const XHTML_NAMESPACE = 'xmlns:xhtml="http://www.w3.org/1999/xhtml"';
const CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800";

export const sitemapHeaders = {
  "Content-Type": "text/xml; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": CACHE_CONTROL,
} as const;

export const sitemapStylesheetHeaders = {
  "Content-Type": "text/xsl; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": CACHE_CONTROL,
} as const;

export function buildSitemapIndexXml() {
  const lastModified = getLastModified();
  const sitemapPaths = ["/sitemaps/pages.xml", "/sitemaps/games.xml", "/sitemaps/blog.xml"];
  const sitemaps = sitemapPaths
    .map(
      (path) => `<sitemap>
<loc>${escapeXml(`${siteConfig.url}${path}`)}</loc>
<lastmod>${lastModified}</lastmod>
</sitemap>`,
    )
    .join("\n");

  return `${XML_DECLARATION}
${XML_STYLESHEET}
<sitemapindex ${SITEMAP_NAMESPACE}>
${sitemaps}
</sitemapindex>`;
}

export function buildPagesSitemapXml() {
  return buildUrlSetXml(
    staticSeoPaths.map((path) => ({
      path,
      changeFrequency: path === "/" ? "daily" : "weekly",
      priority: path === "/" ? 1 : 0.7,
    })),
  );
}

export function buildGamesSitemapXml() {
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

function buildUrlSetXml(entries: SitemapEntry[]) {
  const lastModified = getLastModified();
  const urls = routing.locales
    .flatMap((locale) =>
      entries.map((entry) => {
        const loc = getLocalizedPath(entry.path, locale);
        const alternateLinks = [
          ...routing.locales.map(
            (alternateLocale) =>
              `<xhtml:link rel="alternate" hreflang="${alternateLocale}" href="${escapeXml(
                getLocalizedPath(entry.path, alternateLocale),
              )}" />`,
          ),
          `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(
            getLocalizedPath(entry.path, routing.defaultLocale),
          )}" />`,
        ].join("\n");

        return `<url>
<loc>${escapeXml(loc)}</loc>
${alternateLinks}
<lastmod>${lastModified}</lastmod>
<changefreq>${entry.changeFrequency}</changefreq>
<priority>${entry.priority}</priority>
</url>`;
      }),
    )
    .join("\n");

  return `${XML_DECLARATION}
${XML_STYLESHEET}
<urlset ${SITEMAP_NAMESPACE} ${XHTML_NAMESPACE}>
${urls}
</urlset>`;
}

export function buildSitemapStylesheet() {
  return `${XML_DECLARATION}
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <xsl:output method="html" encoding="UTF-8" indent="yes" />
  <xsl:template match="/">
    <html lang="en">
      <head>
        <title>RetroPixel Sitemap</title>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          body {
            margin: 0;
            color: #1f2937;
            background: #f8fafc;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          }
          main {
            width: min(1120px, calc(100vw - 48px));
            margin: 32px auto;
          }
          h1 {
            margin: 0 0 8px;
            font-size: 28px;
            line-height: 1.2;
          }
          p {
            margin: 0 0 24px;
            color: #64748b;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            background: #ffffff;
            border: 1px solid #dbe3ef;
          }
          th,
          td {
            padding: 10px 12px;
            border-bottom: 1px solid #e5edf6;
            text-align: left;
            vertical-align: top;
            font-size: 14px;
          }
          th {
            color: #334155;
            background: #edf3fa;
            font-weight: 700;
          }
          a {
            color: #0f5faa;
            text-decoration: none;
          }
          a:hover {
            text-decoration: underline;
          }
          .muted {
            color: #64748b;
            white-space: nowrap;
          }
          .alternates {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
          }
          .alternates a,
          .alternates span {
            color: #475569;
            background: #f1f5f9;
            border: 1px solid #dbe3ef;
            padding: 2px 6px;
          }
        </style>
      </head>
      <body>
        <main>
          <xsl:choose>
            <xsl:when test="sitemap:sitemapindex">
              <h1>RetroPixel Sitemap Index</h1>
              <p>This XML sitemap index links to the crawlable sitemap files.</p>
              <table>
                <thead>
                  <tr>
                    <th>Location</th>
                    <th>Last Modified</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sitemap:sitemapindex/sitemap:sitemap">
                    <tr>
                      <td>
                        <a href="{sitemap:loc}">
                          <xsl:value-of select="sitemap:loc" />
                        </a>
                      </td>
                      <td class="muted">
                        <xsl:value-of select="sitemap:lastmod" />
                      </td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:when>
            <xsl:otherwise>
              <h1>RetroPixel URL Sitemap</h1>
              <p>This XML sitemap is formatted for browsers and remains readable by search engines.</p>
              <table>
                <thead>
                  <tr>
                    <th>URL</th>
                    <th>Last Modified</th>
                    <th>Change Frequency</th>
                    <th>Priority</th>
                    <th>Alternates</th>
                  </tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sitemap:urlset/sitemap:url">
                    <tr>
                      <td>
                        <a href="{sitemap:loc}">
                          <xsl:value-of select="sitemap:loc" />
                        </a>
                      </td>
                      <td class="muted">
                        <xsl:value-of select="sitemap:lastmod" />
                      </td>
                      <td class="muted">
                        <xsl:value-of select="sitemap:changefreq" />
                      </td>
                      <td class="muted">
                        <xsl:value-of select="sitemap:priority" />
                      </td>
                      <td>
                        <div class="alternates">
                          <xsl:for-each select="xhtml:link">
                            <a href="{@href}">
                              <xsl:value-of select="@hreflang" />
                            </a>
                          </xsl:for-each>
                        </div>
                      </td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:otherwise>
          </xsl:choose>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`;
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
