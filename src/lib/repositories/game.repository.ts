import { getD1Database } from "@/lib/d1/server";
import { games as seedGames } from "@/lib/games";
import { getFaqsByGameId, upsertFaqs as replaceFaqs } from "@/lib/repositories/faq.repository";
import type { GameEntry, GameFaq, GameListItem, GameScreenshot, GameUpsertInput } from "@/types/game";

type GameRow = {
  id: string;
  title: string;
  slug: string;
  platform: string;
  cover: string | null;
  genre: string | null;
  year: number | null;
  publisher: string | null;
  developer: string | null;
  region: string | null;
  language: string | null;
  players: string | null;
  file_size: string | null;
  rating: number | null;
  description: string | null;
  storyline: string | null;
  gameplay: string | null;
  tips: string | null;
  source_url: string | null;
  rank: number | null;
  updated_at: string | null;
};

type ScreenshotRow = {
  game_id: string;
  image_url: string;
  sort_order: number | null;
};

const DEFAULT_PLATFORM = "Game Boy Advance";
const LIST_SELECT =
  "id,title,slug,platform,cover,genre,year,publisher,developer,rating,description,rank,updated_at";

export type GamesPage = {
  games: GameListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export async function getTopGames(limit = 100): Promise<GameListItem[]> {
  const db = await getD1Database();

  if (!db) {
    return seedGames.slice(0, limit).map(toListItem);
  }

  const { results } = await readOrFallback(
    () =>
      db
        .prepare(
          `select ${LIST_SELECT}
           from games
           where platform = ?
           order by rank is null, rank asc, title asc
           limit ?`,
        )
        .bind("gba", limit)
        .all<GameRow>(),
    emptyD1Result<GameRow>(),
  );

  if (results.length === 0) {
    return seedGames.slice(0, limit).map(toListItem);
  }

  return results.map(rowToListItem);
}

export async function getGamesPage(page = 1, pageSize = 20): Promise<GamesPage> {
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
  const db = await getD1Database();

  if (!db) {
    return paginateSeedGames(safePage, safePageSize);
  }

  const countRow = await readOrFallback(
    () => db.prepare("select count(*) as total from games where platform = ?").bind("gba").first<{ total: number }>(),
    null,
  );
  const total = Number(countRow?.total ?? 0);

  if (total === 0) {
    return paginateSeedGames(safePage, safePageSize);
  }

  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const currentPage = Math.min(safePage, totalPages);
  const { results } = await db
    .prepare(
      `select ${LIST_SELECT}
       from games
       where platform = ?
       order by rank is null, rank asc, title asc
       limit ? offset ?`,
    )
    .bind("gba", safePageSize, (currentPage - 1) * safePageSize)
    .all<GameRow>();

  return {
    games: results.map(rowToListItem),
    page: currentPage,
    pageSize: safePageSize,
    total,
    totalPages,
  };
}

export async function getAllGames(): Promise<GameListItem[]> {
  const firstPage = await getGamesPage(1, 100);
  if (firstPage.totalPages === 1) {
    return firstPage.games;
  }

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) => getGamesPage(index + 2, 100)),
  );

  return firstPage.games.concat(remainingPages.flatMap((page) => page.games));
}

export async function getGameBySlug(slug: string): Promise<GameEntry | undefined> {
  const db = await getD1Database();

  if (!db) {
    return seedGames.find((game) => game.slug === slug);
  }

  const row = await readOrFallback(
    () => db.prepare("select * from games where slug = ? limit 1").bind(slug).first<GameRow>(),
    null,
  );

  if (!row) {
    return seedGames.find((game) => game.slug === slug);
  }

  const [screenshots, faqs] = await Promise.all([
    getScreenshotsByGameId(row.id),
    getFaqsByGameId(row.id),
  ]);

  return rowToEntry(row, screenshots, faqs);
}

export async function getRelatedGames(game: GameEntry, limit = 4): Promise<GameListItem[]> {
  const db = await getD1Database();

  if (!db || !game.id) {
    return seedGames
      .filter((candidate) => candidate.slug !== game.slug && candidate.genre === game.genre)
      .concat(seedGames.filter((candidate) => candidate.slug !== game.slug && candidate.genre !== game.genre))
      .slice(0, limit)
      .map(toListItem);
  }

  const sameGenre = await readOrFallback(
    () =>
      db
        .prepare(
          `select ${LIST_SELECT}
           from games
           where platform = ? and slug <> ? and genre = ?
           order by rank is null, rank asc, title asc
           limit ?`,
        )
        .bind("gba", game.slug, game.genre, limit)
        .all<GameRow>(),
    emptyD1Result<GameRow>(),
  );

  if (sameGenre.results.length >= limit) {
    return sameGenre.results.map(rowToListItem);
  }

  const fallback = await readOrFallback(
    () =>
      db
        .prepare(
          `select ${LIST_SELECT}
           from games
           where platform = ? and slug <> ?
           order by rank is null, rank asc, title asc
           limit ?`,
        )
        .bind("gba", game.slug, limit)
        .all<GameRow>(),
    emptyD1Result<GameRow>(),
  );

  const seen = new Set(sameGenre.results.map((row) => row.slug));
  return sameGenre.results
    .concat(fallback.results.filter((row) => !seen.has(row.slug)))
    .slice(0, limit)
    .map(rowToListItem);
}

export async function upsertGame(game: GameUpsertInput): Promise<GameEntry> {
  const db = await getD1Database();

  if (!db) {
    throw new Error("Cloudflare D1 DB binding is not configured.");
  }

  const id = game.id ?? crypto.randomUUID();
  const row = entryToRow({ ...game, id });

  await db
    .prepare(
      `insert into games (
        id, title, slug, platform, cover, genre, year, publisher, developer,
        region, language, players, file_size, rating, description, storyline,
        gameplay, tips, source_url, rank, updated_at
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      on conflict(slug) do update set
        title = excluded.title,
        platform = excluded.platform,
        cover = excluded.cover,
        genre = excluded.genre,
        year = excluded.year,
        publisher = excluded.publisher,
        developer = excluded.developer,
        region = excluded.region,
        language = excluded.language,
        players = excluded.players,
        file_size = excluded.file_size,
        rating = excluded.rating,
        description = excluded.description,
        storyline = excluded.storyline,
        gameplay = excluded.gameplay,
        tips = excluded.tips,
        source_url = excluded.source_url,
        rank = excluded.rank,
        updated_at = excluded.updated_at`,
    )
    .bind(
      row.id,
      row.title,
      row.slug,
      row.platform,
      row.cover,
      row.genre,
      row.year,
      row.publisher,
      row.developer,
      row.region,
      row.language,
      row.players,
      row.file_size,
      row.rating,
      row.description,
      row.storyline,
      row.gameplay,
      row.tips,
      row.source_url,
      row.rank,
      row.updated_at,
    )
    .run();

  const saved = await db.prepare("select * from games where slug = ? limit 1").bind(game.slug).first<GameRow>();

  if (!saved) {
    throw new Error(`D1 upsert did not return a row for ${game.slug}`);
  }

  return rowToEntry(saved, [], []);
}

export async function upsertScreenshots(gameId: string, screenshots: GameScreenshot[]) {
  const db = await getD1Database();

  if (!db) {
    throw new Error("Cloudflare D1 DB binding is not configured.");
  }

  const statements = [db.prepare("delete from game_screenshots where game_id = ?").bind(gameId)];

  for (const screenshot of screenshots) {
    statements.push(
      db
        .prepare("insert into game_screenshots (id, game_id, image_url, sort_order) values (?, ?, ?, ?)")
        .bind(crypto.randomUUID(), gameId, screenshot.imageUrl, screenshot.sortOrder),
    );
  }

  await db.batch(statements);
}

export async function upsertFaqs(gameId: string, faqs: GameFaq[]) {
  await replaceFaqs(gameId, faqs);
}

async function getScreenshotsByGameId(gameId: string): Promise<ScreenshotRow[]> {
  const db = await getD1Database();

  if (!db) {
    return [];
  }

  const { results } = await readOrFallback(
    () =>
      db
        .prepare("select game_id,image_url,sort_order from game_screenshots where game_id = ? order by sort_order asc")
        .bind(gameId)
        .all<ScreenshotRow>(),
    emptyD1Result<ScreenshotRow>(),
  );

  return results;
}

async function readOrFallback<T>(read: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof Error && /no such table/i.test(error.message)) {
      return fallback;
    }

    throw error;
  }
}

function emptyD1Result<T>(): D1Result<T> {
  return {
    results: [],
    success: true,
    meta: {
      changed_db: false,
      changes: 0,
      duration: 0,
      last_row_id: 0,
      rows_read: 0,
      rows_written: 0,
      served_by: "fallback",
      size_after: 0,
    },
  };
}

function rowToEntry(row: GameRow, screenshotRows: ScreenshotRow[], faqs: GameFaq[]): GameEntry {
  const title = row.title;
  const genre = row.genre ?? "GBA";
  const releaseYear = row.year ?? 2001;
  const description = row.description ?? `Play ${title} with RetroPixel's browser GBA emulator.`;
  const storyline = row.storyline ?? description;
  const gameplay = row.gameplay ?? description;
  const tips = parseTips(row.tips);
  const publisher = resolveCompany(row.publisher, description, "publisher");
  const developer = resolveCompany(row.developer, description, "developer");

  return {
    id: row.id,
    slug: row.slug,
    title,
    shortTitle: makeShortTitle(title),
    metaTitle: `${title} Online`,
    metaDescription: makeMetaDescription(title, description),
    description,
    platform: row.platform ?? DEFAULT_PLATFORM,
    cover: row.cover ?? undefined,
    screenshots: screenshotRows.map((screenshot) => ({
      imageUrl: screenshot.image_url,
      sortOrder: screenshot.sort_order ?? 0,
    })),
    genre,
    releaseYear,
    publisher,
    developer,
    players: row.players ?? "1 player",
    region: row.region ?? DEFAULT_PLATFORM,
    language: row.language ?? "English",
    fileSize: row.file_size ?? undefined,
    rating: row.rating ?? undefined,
    rank: row.rank ?? undefined,
    difficulty: inferDifficulty(genre),
    keywords: [`${title} online`, `${title} gba`, "gba emulator"],
    highlights: makeHighlights(title, genre),
    howToPlay: makeHowToPlay(title),
    storyline,
    gameplay,
    tips,
    sourceUrl: row.source_url ?? undefined,
    faqs: faqs.length > 0 ? faqs : makeFaqs(title),
    updatedAt: row.updated_at ?? undefined,
  };
}

function resolveCompany(value: string | null, description: string, kind: "developer" | "publisher") {
  if (value && value !== "Unknown") {
    return value;
  }

  const pattern =
    kind === "developer"
      ? /由\s*([^，。,；;]{2,80}?)\s*(?:开发|開發|制作|製作)|developed\s+by\s+([^,.;]{2,80})/i
      : /(?:开发|開發|制作|製作)\s*(?:并|、|，|,)?\s*(?:由)?\s*([^，。,；;]{2,80}?)\s*(?:发行|發行|出版)|published\s+by\s+([^,.;]{2,80})/i;
  const match = description.match(pattern);
  const company = match?.[1] ?? match?.[2];

  return company?.trim() || "Unknown";
}

function rowToListItem(row: GameRow): GameListItem {
  const description = row.description ?? `Play ${row.title} with RetroPixel's browser GBA emulator.`;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    metaTitle: `${row.title} Online`,
    metaDescription: makeMetaDescription(row.title, description),
    description,
    platform: row.platform ?? DEFAULT_PLATFORM,
    cover: row.cover ?? undefined,
    genre: row.genre ?? "GBA",
    releaseYear: row.year ?? 2001,
    publisher: row.publisher ?? "Unknown",
    developer: row.developer ?? "Unknown",
    rating: row.rating ?? undefined,
    rank: row.rank ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  };
}

function toListItem(game: GameEntry): GameListItem {
  const {
    id,
    slug,
    title,
    metaTitle,
    metaDescription,
    description,
    platform,
    cover,
    genre,
    releaseYear,
    publisher,
    developer,
    rating,
    rank,
    updatedAt,
  } = game;

  return {
    id,
    slug,
    title,
    metaTitle,
    metaDescription,
    description,
    platform,
    cover,
    genre,
    releaseYear,
    publisher,
    developer,
    rating,
    rank,
    updatedAt,
  };
}

function paginateSeedGames(page: number, pageSize: number): GamesPage {
  const total = seedGames.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  return {
    games: seedGames.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(toListItem),
    page: currentPage,
    pageSize,
    total,
    totalPages,
  };
}

function entryToRow(game: GameUpsertInput & { id: string }): GameRow {
  return {
    id: game.id,
    title: game.title.trim(),
    slug: game.slug,
    platform: game.platform,
    cover: game.cover ?? null,
    genre: game.genre,
    year: game.releaseYear,
    publisher: game.publisher,
    developer: game.developer,
    region: game.region,
    language: game.language,
    players: game.players,
    file_size: game.fileSize ?? null,
    rating: game.rating ?? null,
    description: game.description.slice(0, 500),
    storyline: game.storyline,
    gameplay: game.gameplay,
    tips: game.tips.join("\n"),
    source_url: game.sourceUrl ?? null,
    rank: game.rank ?? null,
    updated_at: new Date().toISOString(),
  };
}

function makeShortTitle(title: string) {
  return title.replace(/^Pokemon\s+/i, "").replace(/^The Legend of Zelda:\s+/i, "");
}

function makeMetaDescription(title: string, description: string) {
  const base = description.length > 138 ? `${description.slice(0, 135).trim()}...` : description;

  return base.includes(title) ? base : `${title}: ${base}`;
}

function makeHighlights(title: string, genre: string) {
  return [
    `${title} is indexed in RetroPixel's GBA library with genre, release, and publisher details.`,
    `Browser save states make ${genre.toLowerCase()} sessions easier to pause and resume.`,
    "RetroPixel runs legally owned local GBA files with keyboard and touch controls.",
  ];
}

function makeHowToPlay(title: string) {
  return [
    `Open RetroPixel and load your legally owned ${title} .gba file.`,
    "Use keyboard controls or the mobile touch overlay to play in the browser.",
    "Keep browser storage enabled so local saves and save states can persist.",
  ];
}

function makeFaqs(title: string): GameFaq[] {
  return [
    {
      question: `Can I play ${title} without installing an emulator?`,
      answer: "Yes. RetroPixel runs in modern browsers and loads local GBA files.",
    },
    {
      question: `Does RetroPixel provide a ${title} ROM download?`,
      answer: "No. RetroPixel does not host or distribute ROM files. Use a legally owned local .gba file.",
    },
    {
      question: `Can ${title} save progress in the browser?`,
      answer: "Yes. Browser-local SRAM and save states are supported when storage is available.",
    },
  ];
}

function parseTips(value: string | null) {
  if (!value) {
    return [
      "Create save states before bosses or difficult routes.",
      "Keep in-game saves alongside browser save states.",
      "Use keyboard controls when precise timing matters.",
      "Enable browser storage so progress can persist.",
      "Try shorter sessions first to confirm performance on your device.",
    ];
  }

  return value
    .split(/\n+/)
    .map((item) => item.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

function inferDifficulty(genre: string): GameEntry["difficulty"] {
  if (/strategy|metroid|castlevania|action/i.test(genre)) {
    return "Challenging";
  }

  if (/kirby|puzzle|platform/i.test(genre)) {
    return "Relaxed";
  }

  return "Moderate";
}
