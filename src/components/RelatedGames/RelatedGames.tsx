import { Link } from "@/i18n/navigation";
import { getGamePath } from "@/lib/games";
import type { GameListItem } from "@/types/game";

type RelatedGamesProps = {
  games: GameListItem[];
};

export function RelatedGames({ games }: RelatedGamesProps) {
  if (games.length === 0) {
    return null;
  }

  return (
    <div className="related-games">
      {games.map((game) => (
        <Link href={getGamePath(game.slug)} key={game.slug}>
          <strong>{game.title}</strong>
          <span>
            {game.genre} / {game.releaseYear}
          </span>
        </Link>
      ))}
    </div>
  );
}
