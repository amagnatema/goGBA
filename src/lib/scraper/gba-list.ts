import { fetchWithTimeout } from "@/lib/fetch-timeout";

export type ScrapedGameListItem = {
  title: string;
  slug: string;
  cover?: string;
  detailUrl: string;
  rank: number;
};

const SOURCE_URL = "https://emulatorgamer.com/zh-cn/games";
const SOURCE_PAGE_SIZE = 30;

export async function scrapePopularGbaList(limit = 100): Promise<ScrapedGameListItem[]> {
  const seen = new Set<string>();
  const games: ScrapedGameListItem[] = [];

  for (let page = 1; games.length < limit; page += 1) {
    const pageUrl = new URL(SOURCE_URL);
    pageUrl.searchParams.set("platform", "gba");
    pageUrl.searchParams.set("sort", "popular");
    pageUrl.searchParams.set("page", String(page));
    const response = await fetchWithTimeout(pageUrl, {
      headers: {
        "User-Agent": "RetroPixelBot/1.0 (+https://retropixel.cc)",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch GBA list page ${page}: ${response.status}`);
    }

    const html = await response.text();
    const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
    let addedOnPage = 0;

    for (const match of links) {
      const href = decodeHtml(match[1]);
      const body = match[2];

      if (!/\/games\//i.test(href)) {
        continue;
      }

      const title = cleanText(stripTags(body));
      if (!title || title.length < 2) {
        continue;
      }

      const detailUrl = new URL(href, pageUrl).toString();
      const slug = getSourceGameSlug(detailUrl, title);
      if (seen.has(slug)) {
        continue;
      }

      seen.add(slug);
      addedOnPage += 1;
      games.push({
        title,
        slug,
        cover: extractFirstImage(body, detailUrl),
        detailUrl,
        rank: games.length + 1,
      });

      if (games.length >= limit) {
        break;
      }
    }

    if (addedOnPage === 0 || addedOnPage < SOURCE_PAGE_SIZE) {
      break;
    }
  }

  return games;
}

function getSourceGameSlug(detailUrl: string, fallbackTitle: string) {
  const sourceSlug = decodeURIComponent(new URL(detailUrl).pathname.split("/").filter(Boolean).at(-1) ?? "");

  return slugify(sourceSlug || fallbackTitle);
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function cleanText(value: string) {
  return decodeHtml(value).replace(/\s+/g, " ").trim();
}

export function stripTags(value: string) {
  return value.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ");
}

export function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, " ")
    .replace(/&nbsp;/g, " ");
}

function extractFirstImage(html: string, baseUrl: string) {
  const match = html.match(/<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/i);

  if (!match) {
    return undefined;
  }

  return new URL(decodeHtml(match[1]), baseUrl).toString();
}
