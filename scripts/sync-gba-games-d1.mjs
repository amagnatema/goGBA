import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SOURCE_URL = "https://emulatorgamer.com/zh-cn/games?platform=gba&sort=popular";
const args = process.argv.slice(2);
const limit = clamp(Number(readArg("limit") ?? 100), 1, 100);
const isRemote = !args.includes("--local");
const databaseName = readArg("database") ?? "retropixel-games";
const assetBucketName = readArg("asset-bucket") ?? process.env.ASSET_BUCKET_NAME ?? "retropixel-assets";
const assetPublicBaseUrl = trimTrailingSlash(
  readArg("asset-base-url") ??
    process.env.ASSET_PUBLIC_BASE_URL ??
    "https://assets.retropixel.cc",
);
const shouldUploadAssets = !args.includes("--skip-assets");

const games = await scrapePopularGbaList(limit);
let synced = 0;

for (const item of games) {
  const detail = await scrapeGbaDetail(item.detailUrl);
  const title = (detail.title ?? item.title).trim();
  const genre = detail.genre ?? "GBA";
  const description = detail.description ?? `${title} is a popular Game Boy Advance game in the RetroPixel library.`;
  const content = generateFallbackContent({ title, genre, description });
  const gameId = crypto.randomUUID();
  const cover = shouldUploadAssets
    ? await mirrorAsset(detail.cover ?? item.cover ?? null, {
        keyPrefix: `gba/covers/${item.slug}`,
      })
    : detail.cover ?? item.cover ?? null;
  const screenshots = [];

  for (const screenshot of detail.screenshots) {
    screenshots.push({
      ...screenshot,
      imageUrl: shouldUploadAssets
          ? await mirrorAsset(screenshot.imageUrl, {
              keyPrefix: `gba/screenshots/${item.slug}-${screenshot.sortOrder}`,
            })
        : screenshot.imageUrl,
    });
  }

  const row = {
    id: gameId,
    title,
    slug: item.slug,
    platform: "gba",
    cover,
    genre,
    year: detail.year ?? 2001,
    publisher: detail.publisher ?? "Unknown",
    developer: detail.developer ?? "Unknown",
    region: detail.region ?? "Game Boy Advance",
    language: detail.language ?? "English",
    players: detail.players ?? "1 player",
    file_size: detail.fileSize ?? null,
    rating: detail.rating ?? null,
    description: description.slice(0, 500),
    storyline: content.storyline,
    gameplay: content.gameplay,
    tips: content.tips.join("\n"),
    source_url: item.detailUrl,
    rank: item.rank,
    updated_at: new Date().toISOString(),
  };

  const gameSql = [upsertGameSql(row)];
  gameSql.push(`delete from game_screenshots where game_id = (select id from games where slug = ${q(row.slug)});`);
  for (const screenshot of screenshots.filter((item) => item.imageUrl)) {
    gameSql.push(
      `insert into game_screenshots (id, game_id, image_url, sort_order)
       values (${q(crypto.randomUUID())}, (select id from games where slug = ${q(row.slug)}), ${q(screenshot.imageUrl)}, ${screenshot.sortOrder});`,
    );
  }

  gameSql.push(`delete from game_faqs where game_id = (select id from games where slug = ${q(row.slug)});`);
  for (const faq of content.faqs) {
    gameSql.push(
      `insert into game_faqs (id, game_id, question, answer)
       values (${q(crypto.randomUUID())}, (select id from games where slug = ${q(row.slug)}), ${q(faq.question)}, ${q(faq.answer)});`,
    );
  }

  executeSql(gameSql, `game ${synced + 1}/${games.length}: ${title}`);
  synced += 1;
}

executeSql(
  [
  `insert into sync_logs (id, source, status, total, duration, message)
   values (${q(crypto.randomUUID())}, 'local-d1-manual-sync', 'success', ${games.length}, 0, ${q(`Synced ${games.length} GBA games from local task.`)});`,
  ],
  "sync log",
);

console.log(`Done. Persisted ${synced} games into ${isRemote ? "remote" : "local"} D1 database '${databaseName}'.`);

function executeSql(sql, label) {
  const filePath = path.join(os.tmpdir(), `retropixel-gba-sync-${crypto.randomUUID()}.sql`);
  fs.writeFileSync(filePath, sql.join("\n"));

  try {
    console.log(`Persisting ${label}...`);
    execFileSync(
      "npx",
      ["wrangler", "d1", "execute", databaseName, isRemote ? "--remote" : "--local", "--file", filePath],
      { stdio: "inherit" },
    );
  } finally {
    fs.unlinkSync(filePath);
  }
}

async function scrapePopularGbaList(max) {
  const seen = new Set();
  const result = [];

  for (let page = 1; result.length < max; page += 1) {
    const pageUrl = new URL(SOURCE_URL);
    pageUrl.searchParams.set("page", String(page));
    const response = await fetchWithTimeout(pageUrl);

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
      result.push({
        title,
        slug,
        cover: extractFirstImage(body, detailUrl),
        detailUrl,
        rank: result.length + 1,
      });

      if (result.length >= max) {
        break;
      }
    }

    if (addedOnPage === 0 || addedOnPage < 30) {
      break;
    }
  }

  return result;
}

function getSourceGameSlug(detailUrl, fallbackTitle) {
  const sourceSlug = decodeURIComponent(new URL(detailUrl).pathname.split("/").filter(Boolean).at(-1) ?? "");

  return slugify(sourceSlug || fallbackTitle);
}

async function mirrorAsset(sourceUrl, { keyPrefix }) {
  if (!sourceUrl) {
    return null;
  }

  const asset = await downloadAsset(sourceUrl);
  const key = `${keyPrefix}.${asset.extension}`;
  const filePath = path.join(os.tmpdir(), `retropixel-asset-${crypto.randomUUID()}.${asset.extension}`);

  fs.writeFileSync(filePath, asset.bytes);

  try {
    uploadAsset(filePath, key, asset.contentType);
  } finally {
    fs.unlinkSync(filePath);
  }

  return `${assetPublicBaseUrl}/${key}`;
}

async function downloadAsset(sourceUrl) {
  const response = await fetchAssetWithRetry(sourceUrl);

  if (!response.ok) {
    throw new Error(`download returned ${response.status}`);
  }

  const contentType = normalizeImageContentType(response.headers.get("content-type"));
  const bytes = Buffer.from(await response.arrayBuffer());
  const extension = pickImageExtension(sourceUrl, contentType);

  if (!contentType || !extension) {
    throw new Error(`unsupported image type '${response.headers.get("content-type") ?? "unknown"}'`);
  }

  if (bytes.length === 0) {
    throw new Error("downloaded empty image");
  }

  return { bytes, contentType, extension };
}

async function fetchAssetWithRetry(sourceUrl) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetchWithTimeout(sourceUrl, 30_000);

      if (response.ok || response.status < 500) {
        return response;
      }

      lastError = new Error(`download returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    if (attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 750));
    }
  }

  throw lastError;
}

function uploadAsset(filePath, key, contentType) {
  execFileSync(
    "npx",
    [
      "wrangler",
      "r2",
      "object",
      "put",
      `${assetBucketName}/${key}`,
      isRemote ? "--remote" : "--local",
      "--file",
      filePath,
      "--content-type",
      contentType,
      "--cache-control",
      "public, max-age=31536000, immutable",
    ],
    { stdio: "inherit" },
  );
}

async function scrapeGbaDetail(detailUrl) {
  const response = await fetchWithTimeout(detailUrl);

  if (!response.ok) {
    throw new Error(`Failed to fetch GBA detail: ${response.status}`);
  }

  const html = await response.text();
  const title = pickMeta(html, "og:title") ?? pickTitle(html);
  const description = truncate(pickMeta(html, "description") ?? pickMeta(html, "og:description") ?? firstParagraph(html), 500);
  const images = extractImages(html, detailUrl);
  const gameSchema = pickVideoGameSchema(html);

  return {
    title,
    cover: pickMeta(html, "og:image") ?? images[0],
    screenshots: images.slice(0, 8).map((imageUrl, index) => ({ imageUrl, sortOrder: index })),
    genre: pickLabeledValue(html, ["Genre", "类型", "類型", "ジャンル"]),
    year: normalizeYear(pickLabeledValue(html, ["Year", "Release", "Released", "年份", "発売日"])),
    publisher:
      pickLabeledValue(html, ["Publisher", "发行商", "發行商", "発売元"]) ??
      getSchemaCompany(gameSchema?.publisher) ??
      pickCompanyFromDescription(description, "publisher"),
    developer:
      pickLabeledValue(html, ["Developer", "开发商", "開發商", "開発元"]) ??
      getSchemaCompany(gameSchema?.author) ??
      pickCompanyFromDescription(description, "developer"),
    region: pickLabeledValue(html, ["Region", "地区", "地域"]),
    language: pickLabeledValue(html, ["Language", "语言", "言語"]),
    players: pickLabeledValue(html, ["Players", "Player", "玩家"]),
    fileSize: pickLabeledValue(html, ["File size", "Size", "文件大小"]),
    rating: normalizeRating(pickLabeledValue(html, ["Rating", "Score", "评分"])),
    description,
  };
}

function upsertGameSql(row) {
  const columns = [
    "id",
    "title",
    "slug",
    "platform",
    "cover",
    "genre",
    "year",
    "publisher",
    "developer",
    "region",
    "language",
    "players",
    "file_size",
    "rating",
    "description",
    "storyline",
    "gameplay",
    "tips",
    "source_url",
    "rank",
    "updated_at",
  ];
  const updateColumns = columns.filter((column) => column !== "id" && column !== "slug");

  return `insert into games (${columns.join(", ")})
    values (${columns.map((column) => sqlValue(row[column])).join(", ")})
    on conflict(slug) do update set
      ${updateColumns.map((column) => `${column} = excluded.${column}`).join(", ")};`;
}

function generateFallbackContent(game) {
  return {
    storyline: `${game.title} is part of RetroPixel's curated Game Boy Advance library. The page summarizes the adventure in original terms, with context for players who want to revisit the game through a local browser emulator while keeping ROM files and saves on their own device. ${game.description}`,
    gameplay: `${game.title} fits naturally into short browser sessions because RetroPixel supports local files, keyboard input, touch controls, SRAM, and save states. Players can use the library notes to understand the genre, pacing, and practical setup before loading a legally owned .gba file.`,
    tips: [
      "Create a save state before difficult battles, races, puzzles, or boss rooms.",
      "Keep normal in-game saves as a backup alongside browser save states.",
      "Use keyboard controls for precise timing and touch controls for relaxed mobile play.",
      "Leave browser storage enabled so SRAM and save states can persist.",
      "Check the game detail page for genre, publisher, and play-session context before loading your file.",
    ],
    faqs: [
      {
        question: `Can I play ${game.title} in RetroPixel?`,
        answer: "Yes. RetroPixel can run legally owned local .gba files in a modern browser.",
      },
      {
        question: `Does RetroPixel provide a ${game.title} ROM?`,
        answer: "No. RetroPixel does not host or distribute ROM downloads.",
      },
      {
        question: `Can ${game.title} save progress locally?`,
        answer: "Yes. RetroPixel supports browser-local SRAM and save states when storage is available.",
      },
      {
        question: `Is ${game.title} playable on mobile?`,
        answer: "Yes. RetroPixel includes a touch-control overlay for mobile browsers.",
      },
      {
        question: `Do I need to install a GBA emulator for ${game.title}?`,
        answer: "No desktop install is required. RetroPixel runs in the browser.",
      },
    ],
  };
}

async function fetchWithTimeout(input, timeoutMs = 12_000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, {
      headers: {
        "User-Agent": "RetroPixelBot/1.0 (+https://retropixel.cc)",
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function pickTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);

  return match ? cleanText(stripTags(match[1])).replace(/\s*-\s*EmulatorGamer.*$/i, "") : undefined;
}

function pickMeta(html, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\b(?=[^>]*(?:name|property)=["']${escaped}["'])(?=[^>]*content=["']([^"']+)["'])[^>]*>`, "i");
  const match = html.match(pattern);

  return match ? cleanText(match[1]) : undefined;
}

function firstParagraph(html) {
  const match = html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);

  return match ? cleanText(stripTags(match[1])) : undefined;
}

function pickLabeledValue(html, labels) {
  for (const label of labels) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(
      `${escaped}\\s*:?\\s*</(?:dt|span|div|p|strong|b)>\\s*<(?:a|span|div|p)[^>]*>\\s*([^<\\n]{2,80})`,
      "i",
    );
    const match = html.match(pattern);

    if (match) {
      return cleanText(match[1]);
    }
  }

  return undefined;
}

function pickVideoGameSchema(html) {
  const scripts = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];

  for (const script of scripts) {
    try {
      const data = JSON.parse(script[1]);
      const videoGame = (Array.isArray(data) ? data : [data]).find((item) => item?.["@type"] === "VideoGame");

      if (videoGame) {
        return videoGame;
      }
    } catch {
      // Continue when the source page includes malformed structured data.
    }
  }

  return undefined;
}

function getSchemaCompany(value) {
  if (typeof value === "string") {
    return cleanText(value);
  }

  return typeof value?.name === "string" ? cleanText(value.name) : undefined;
}

function pickCompanyFromDescription(description, kind) {
  if (!description) {
    return undefined;
  }

  const pattern =
    kind === "developer"
      ? /由\s*([^，。,；;]{2,80}?)\s*(?:开发|開發|制作|製作)|developed\s+by\s+([^,.;]{2,80})/i
      : /(?:开发|開發|制作|製作)\s*(?:并|、|，|,)?\s*(?:由)?\s*([^，。,；;]{2,80}?)\s*(?:发行|發行|出版)|published\s+by\s+([^,.;]{2,80})/i;
  const match = description.match(pattern);
  const company = match?.[1] ?? match?.[2];

  return company ? cleanText(company) : undefined;
}

function extractImages(html, baseUrl) {
  const images = [...html.matchAll(/<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => new URL(match[1], baseUrl).toString())
    .filter((url) => /\.(png|jpe?g|webp|avif)(\?|$)/i.test(url));

  return [...new Set(images)];
}

function extractFirstImage(html, baseUrl) {
  const match = html.match(/<img\b[^>]*(?:src|data-src)=["']([^"']+)["'][^>]*>/i);

  if (!match) {
    return undefined;
  }

  return new URL(decodeHtml(match[1]), baseUrl).toString();
}

function normalizeYear(value) {
  if (!value) {
    return undefined;
  }

  const year = Number(value.match(/\b(19[8-9]\d|20[0-2]\d|2030)\b/)?.[1]);

  return Number.isInteger(year) ? year : undefined;
}

function normalizeRating(value) {
  if (!value) {
    return undefined;
  }

  const rating = Number(value.match(/\d+(?:\.\d+)?/)?.[0]);

  return Number.isFinite(rating) ? rating : undefined;
}

function truncate(value, max) {
  if (!value) {
    return undefined;
  }

  return value.length > max ? value.slice(0, max).trim() : value;
}

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function cleanText(value) {
  return decodeHtml(value).replace(/\s+/g, " ").trim();
}

function stripTags(value) {
  return value.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ");
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, " ")
    .replace(/&nbsp;/g, " ");
}

function q(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function sqlValue(value) {
  if (value === null || value === undefined) {
    return "null";
  }

  return typeof value === "number" ? String(value) : q(value);
}

function normalizeImageContentType(value) {
  if (!value) {
    return undefined;
  }

  const contentType = value.split(";")[0].trim().toLowerCase();
  return ["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif"].includes(contentType)
    ? contentType
    : undefined;
}

function pickImageExtension(sourceUrl, contentType) {
  const pathname = new URL(sourceUrl).pathname.toLowerCase();
  const urlExtension = pathname.match(/\.([a-z0-9]+)$/)?.[1];
  const normalizedUrlExtension = urlExtension === "jpeg" ? "jpg" : urlExtension;

  if (["png", "jpg", "webp", "avif", "gif"].includes(normalizedUrlExtension)) {
    return normalizedUrlExtension;
  }

  return {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/avif": "avif",
    "image/gif": "gif",
  }[contentType];
}

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

function readArg(name) {
  return args.find((arg) => arg.startsWith(`--${name}=`))?.split("=")[1];
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}
