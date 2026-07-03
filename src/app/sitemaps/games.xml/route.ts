import { buildGamesSitemapXml, sitemapHeaders } from "@/lib/sitemap";

export const revalidate = 86400;

export async function GET() {
  return new Response(await buildGamesSitemapXml(), {
    headers: sitemapHeaders,
  });
}
