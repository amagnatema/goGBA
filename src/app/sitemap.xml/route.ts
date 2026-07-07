import { buildRootSitemapXml, sitemapHeaders } from "@/lib/sitemap";

export const revalidate = 86400;

export async function GET() {
  return new Response(await buildRootSitemapXml(), {
    headers: sitemapHeaders,
  });
}
