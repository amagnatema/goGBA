import { fetchWithTimeout } from "@/lib/fetch-timeout";
import { cleanText, stripTags } from "@/lib/scraper/gba-list";
import type { GameScreenshot } from "@/types/game";

export type ScrapedGameDetail = {
  title?: string;
  cover?: string;
  screenshots: GameScreenshot[];
  genre?: string;
  year?: number;
  publisher?: string;
  developer?: string;
  description?: string;
  region?: string;
  language?: string;
  players?: string;
  fileSize?: string;
  rating?: number;
};

export async function scrapeGbaDetail(detailUrl: string): Promise<ScrapedGameDetail> {
  const response = await fetchWithTimeout(detailUrl, {
    headers: {
      "User-Agent": "RetroPixelBot/1.0 (+https://retropixel.cc)",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch GBA detail: ${response.status}`);
  }

  const html = await response.text();
  const title = pickMeta(html, "og:title") ?? pickTitle(html);
  const description = truncate(pickMeta(html, "description") ?? pickMeta(html, "og:description") ?? firstParagraph(html), 500);
  const images = extractImages(html, detailUrl);

  return {
    title,
    cover: pickMeta(html, "og:image") ?? images[0],
    screenshots: images.slice(0, 8).map((imageUrl, index) => ({ imageUrl, sortOrder: index })),
    genre: pickLabeledValue(html, ["Genre", "类型", "類型", "ジャンル"]),
    year: normalizeYear(pickLabeledValue(html, ["Year", "Release", "Released", "年份", "発売日"])),
    publisher: pickLabeledValue(html, ["Publisher", "发行商", "發行商", "発売元"]),
    developer: pickLabeledValue(html, ["Developer", "开发商", "開發商", "開発元"]),
    region: pickLabeledValue(html, ["Region", "地区", "地域"]),
    language: pickLabeledValue(html, ["Language", "语言", "言語"]),
    players: pickLabeledValue(html, ["Players", "Player", "玩家"]),
    fileSize: pickLabeledValue(html, ["File size", "Size", "文件大小"]),
    rating: normalizeRating(pickLabeledValue(html, ["Rating", "Score", "评分"])),
    description,
  };
}

function pickTitle(html: string) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);

  return match ? cleanText(stripTags(match[1])).replace(/\s*-\s*EmulatorGamer.*$/i, "") : undefined;
}

function pickMeta(html: string, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\b(?=[^>]*(?:name|property)=["']${escaped}["'])(?=[^>]*content=["']([^"']+)["'])[^>]*>`, "i");
  const match = html.match(pattern);

  return match ? cleanText(match[1]) : undefined;
}

function firstParagraph(html: string) {
  const match = html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);

  return match ? cleanText(stripTags(match[1])) : undefined;
}

function pickLabeledValue(html: string, labels: string[]) {
  for (const label of labels) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`${escaped}\\s*:?\\s*</?[^>]*>\\s*([^<\\n]{2,80})`, "i");
    const match = html.match(pattern);

    if (match) {
      return cleanText(match[1]);
    }
  }

  return undefined;
}

function extractImages(html: string, baseUrl: string) {
  const images = [...html.matchAll(/<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => new URL(match[1], baseUrl).toString())
    .filter((url) => /\.(png|jpe?g|webp|avif)(\?|$)/i.test(url));

  return [...new Set(images)];
}

function normalizeYear(value?: string) {
  if (!value) {
    return undefined;
  }

  const year = Number(value.match(/\b(19[8-9]\d|20[0-2]\d|2030)\b/)?.[1]);

  return Number.isInteger(year) ? year : undefined;
}

function normalizeRating(value?: string) {
  if (!value) {
    return undefined;
  }

  const rating = Number(value.match(/\d+(?:\.\d+)?/)?.[0]);

  return Number.isFinite(rating) ? rating : undefined;
}

function truncate(value: string | undefined, max: number) {
  if (!value) {
    return undefined;
  }

  return value.length > max ? value.slice(0, max).trim() : value;
}
