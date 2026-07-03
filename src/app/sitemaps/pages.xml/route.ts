import { buildPagesSitemapXml, sitemapHeaders } from "@/lib/sitemap";

export const revalidate = 86400;

export function GET() {
  return new Response(buildPagesSitemapXml(), {
    headers: sitemapHeaders,
  });
}
