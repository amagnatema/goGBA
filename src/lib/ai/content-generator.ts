import type { GameEntry, GameFaq } from "@/types/game";

type BaseGameContent = Pick<GameEntry, "title" | "genre" | "description">;

export type GeneratedGameContent = {
  storyline: string;
  gameplay: string;
  tips: string[];
  faqs: GameFaq[];
};

export async function generateGameContent(game: BaseGameContent): Promise<GeneratedGameContent> {
  if (!process.env.OPENAI_API_KEY) {
    return generateFallbackContent(game);
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content:
              "Write original SEO content for a legal browser GBA emulator library. Do not copy source text. Return strict JSON.",
          },
          {
            role: "user",
            content: JSON.stringify({
              title: game.title,
              genre: game.genre,
              description: game.description,
              schema: {
                storyline: "300-500 words",
                gameplay: "300-500 words",
                tips: ["5 concise tips"],
                faqs: [{ question: "string", answer: "string" }],
              },
            }),
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "game_content",
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                storyline: { type: "string" },
                gameplay: { type: "string" },
                tips: { type: "array", items: { type: "string" }, minItems: 5, maxItems: 5 },
                faqs: {
                  type: "array",
                  minItems: 5,
                  maxItems: 8,
                  items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      question: { type: "string" },
                      answer: { type: "string" },
                    },
                    required: ["question", "answer"],
                  },
                },
              },
              required: ["storyline", "gameplay", "tips", "faqs"],
            },
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI content generation failed: ${response.status}`);
    }

    const payload = (await response.json()) as { output_text?: string };
    return normalizeGeneratedContent(JSON.parse(payload.output_text ?? "{}"), game);
  } catch (error) {
    console.error(error);
    return generateFallbackContent(game);
  }
}

function generateFallbackContent(game: BaseGameContent): GeneratedGameContent {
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

function normalizeGeneratedContent(value: Partial<GeneratedGameContent>, game: BaseGameContent): GeneratedGameContent {
  const fallback = generateFallbackContent(game);

  return {
    storyline: value.storyline || fallback.storyline,
    gameplay: value.gameplay || fallback.gameplay,
    tips: Array.isArray(value.tips) && value.tips.length >= 5 ? value.tips.slice(0, 5) : fallback.tips,
    faqs: Array.isArray(value.faqs) && value.faqs.length >= 5 ? value.faqs.slice(0, 8) : fallback.faqs,
  };
}
