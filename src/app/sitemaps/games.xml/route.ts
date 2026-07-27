import { buildGamesSitemapXml, sitemapHeaders } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(await buildGamesSitemapXml(), {
    headers: { ...sitemapHeaders, "Cache-Control": "no-store" },
  });
}
