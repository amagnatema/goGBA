import { Link } from "@/i18n/navigation";
import { getGamePath } from "@/lib/games";
import type { GameListItem } from "@/types/game";

type GameCardProps = {
  game: GameListItem;
};

export function GameCard({ game }: GameCardProps) {
  return (
    <Link className="game-card" href={getGamePath(game.slug)}>
      <span className="game-card-cover" aria-hidden="true">
        {game.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={game.cover} alt="" loading="lazy" />
        ) : null}
      </span>
      <span className="game-card-kicker">
        {game.genre} / {game.releaseYear}
      </span>
      <strong>{game.title}</strong>
      <span className="game-card-description">{game.metaDescription}</span>
    </Link>
  );
}
