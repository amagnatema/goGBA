import { buildSitemapStylesheet, sitemapStylesheetHeaders } from "@/lib/sitemap";

export const revalidate = 86400;

export function GET() {
  return new Response(buildSitemapStylesheet(), {
    headers: sitemapStylesheetHeaders,
  });
}
