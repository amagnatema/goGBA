import { buildSitemapIndexXml, sitemapHeaders } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(buildSitemapIndexXml(), {
    headers: { ...sitemapHeaders, "Cache-Control": "no-store" },
  });
}
