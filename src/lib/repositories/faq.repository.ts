import { getD1Database } from "@/lib/d1/server";
import type { GameFaq } from "@/types/game";

type FaqRow = {
  question: string;
  answer: string;
};

export async function getFaqsByGameId(gameId: string): Promise<GameFaq[]> {
  const db = await getD1Database();

  if (!db) {
    return [];
  }

  let results: FaqRow[] = [];

  try {
    const response = await db
      .prepare("select question,answer from game_faqs where game_id = ? order by created_at asc")
      .bind(gameId)
      .all<FaqRow>();
    results = response.results;
  } catch (error) {
    if (!(error instanceof Error) || !/no such table/i.test(error.message)) {
      throw error;
    }
  }

  return results.map(({ question, answer }) => ({ question, answer }));
}

export async function upsertFaqs(gameId: string, faqs: GameFaq[]) {
  const db = await getD1Database();

  if (!db) {
    throw new Error("Cloudflare D1 DB binding is not configured.");
  }

  const statements = [db.prepare("delete from game_faqs where game_id = ?").bind(gameId)];

  for (const faq of faqs) {
    statements.push(
      db
        .prepare("insert into game_faqs (id, game_id, question, answer) values (?, ?, ?, ?)")
        .bind(crypto.randomUUID(), gameId, faq.question, faq.answer),
    );
  }

  await db.batch(statements);
}
