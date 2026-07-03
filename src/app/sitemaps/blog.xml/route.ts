import { buildBlogSitemapXml, sitemapHeaders } from "@/lib/sitemap";

export const revalidate = 86400;

export function GET() {
  return new Response(buildBlogSitemapXml(), {
    headers: sitemapHeaders,
  });
}
