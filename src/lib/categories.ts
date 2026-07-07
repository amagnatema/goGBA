import type { GameListItem } from "@/types/game";

export type GameCategory = {
  slug: string;
  label: string;
  description: string;
  matches: string[];
};

export const gameCategories = [
  {
    slug: "rpg",
    label: "GBA RPG Games",
    description: "Story-driven Game Boy Advance adventures with parties, progress, and long-form saves.",
    matches: ["rpg"],
  },
  {
    slug: "action",
    label: "GBA Action Games",
    description: "Fast Game Boy Advance games built around reflexes, combat, and responsive browser controls.",
    matches: ["action"],
  },
  {
    slug: "adventure",
    label: "GBA Adventure Games",
    description: "Exploration-heavy Game Boy Advance games with memorable worlds and quick local save support.",
    matches: ["adventure"],
  },
  {
    slug: "platform",
    label: "GBA Platform Games",
    description: "Jumping, timing, and stage-based Game Boy Advance games for short browser sessions.",
    matches: ["platform", "platformer"],
  },
  {
    slug: "sports",
    label: "GBA Sports Games",
    description: "Arcade and simulation-style Game Boy Advance sports games playable from local files.",
    matches: ["sports", "racing"],
  },
] as const satisfies GameCategory[];

export function getCategoryBySlug(slug: string) {
  return gameCategories.find((category) => category.slug === slug);
}

export function getCategoryPath(slug: string) {
  return `/category/${slug}`;
}

export function filterGamesByCategory(games: GameListItem[], category: GameCategory) {
  return games.filter((game) => {
    const genre = game.genre.toLowerCase();

    return category.matches.some((match) => genre.includes(match));
  });
}
