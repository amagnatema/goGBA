import { GameCard } from "@/components/GameCard/GameCard";
import type { GameListItem } from "@/types/game";

type PopularGamesProps = {
  games: GameListItem[];
};

export function PopularGames({ games }: PopularGamesProps) {
  return (
    <div className="game-card-grid">
      {games.map((game) => (
        <GameCard game={game} key={game.slug} />
      ))}
    </div>
  );
}
