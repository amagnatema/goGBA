import { generateGameContent } from "@/lib/ai/content-generator";
import { upsertFaqs, upsertGame, upsertScreenshots } from "@/lib/repositories/game.repository";
import { scrapeGbaDetail } from "@/lib/scraper/gba-detail";
import { scrapePopularGbaList } from "@/lib/scraper/gba-list";
import { getD1Database } from "@/lib/d1/server";
import { getAssetBucket } from "@/lib/d1/server";
import { mirrorImageToR2 } from "@/lib/services/r2-assets.service";
import type { GameUpsertInput } from "@/types/game";

type SyncResult = {
  status: "success" | "partial" | "failed";
  total: number;
  synced: number;
  failed: number;
  duration: number;
  message: string;
};

export async function syncPopularGbaGames(limit = 100): Promise<SyncResult> {
  const startedAt = Date.now();
  let total = 0;
  let synced = 0;
  let failed = 0;
  const errors: string[] = [];

  try {
    if (!(await getAssetBucket())) {
      throw new Error("Cloudflare R2 ASSET_BUCKET binding is not configured.");
    }

    const list = await scrapePopularGbaList(limit);
    total = list.length;

    for (const item of list) {
      try {
        const detail = await scrapeGbaDetail(item.detailUrl);
        const title = (detail.title ?? item.title).trim();
        const genre = detail.genre ?? "GBA";
        const description = detail.description ?? `${title} is a popular Game Boy Advance game in the RetroPixel library.`;
        const generated = await generateGameContent({ title, genre, description });
        const coverSource = detail.cover ?? item.cover;
        const cover = await mirrorImageToR2(coverSource, {
          keyPrefix: `gba/covers/${item.slug}`,
        });
        const screenshots = await Promise.all(
          detail.screenshots.map(async (screenshot) => ({
            ...screenshot,
            imageUrl:
              (await mirrorImageToR2(screenshot.imageUrl, {
                keyPrefix: `gba/screenshots/${item.slug}-${screenshot.sortOrder}`,
              })) ?? screenshot.imageUrl,
          })),
        );
        const gameInput: GameUpsertInput = {
          title,
          slug: item.slug,
          shortTitle: title,
          metaTitle: `${title} Online`,
          metaDescription: `${title}: ${description}`.slice(0, 155),
          description,
          platform: "gba",
          cover,
          genre,
          releaseYear: detail.year ?? 2001,
          publisher: detail.publisher ?? "Unknown",
          developer: detail.developer ?? "Unknown",
          region: detail.region ?? "Game Boy Advance",
          language: detail.language ?? "English",
          players: detail.players ?? "1 player",
          fileSize: detail.fileSize,
          rating: detail.rating,
          rank: item.rank,
          difficulty: "Moderate",
          keywords: [`${title} online`, `${title} gba`, "gba emulator"],
          highlights: [
            `${title} is part of RetroPixel's synced GBA library.`,
            "Local save states help browser sessions resume quickly.",
            "Keyboard and touch controls are available for legally owned local files.",
          ],
          howToPlay: [
            `Load your legally owned ${title} .gba file in RetroPixel.`,
            "Use keyboard or mobile touch controls to play in the browser.",
            "Save with in-game saves and RetroPixel save states for checkpoints.",
          ],
          storyline: generated.storyline,
          gameplay: generated.gameplay,
          tips: generated.tips,
          sourceUrl: item.detailUrl,
        };

        const game = await upsertGame(gameInput);
        if (!game.id) {
          throw new Error(`Upsert returned no game id for ${title}`);
        }

        await upsertScreenshots(game.id, screenshots);
        await upsertFaqs(game.id, generated.faqs);
        synced += 1;
      } catch (error) {
        failed += 1;
        errors.push(`${item.title}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    const result: SyncResult = {
      status: failed === 0 ? "success" : synced > 0 ? "partial" : "failed",
      total,
      synced,
      failed,
      duration: Date.now() - startedAt,
      message: errors.slice(0, 5).join("; ") || `Synced ${synced} GBA games.`,
    };

    await recordSyncLog(result);
    return result;
  } catch (error) {
    const result: SyncResult = {
      status: "failed",
      total,
      synced,
      failed: total || 1,
      duration: Date.now() - startedAt,
      message: error instanceof Error ? error.message : String(error),
    };

    await recordSyncLog(result);
    return result;
  }
}

async function recordSyncLog(result: SyncResult) {
  try {
    const db = await getD1Database();

    if (!db) {
      return;
    }

    await db
      .prepare("insert into sync_logs (id, source, status, total, duration, message) values (?, ?, ?, ?, ?, ?)")
      .bind(
        crypto.randomUUID(),
        "emulatorgamer-gba-popular",
        result.status,
        result.total,
        result.duration,
        result.message,
      )
      .run();
  } catch (error) {
    console.error("Failed to record sync log", error);
  }
}
