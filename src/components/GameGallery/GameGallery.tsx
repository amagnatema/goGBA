import type { GameScreenshot } from "@/types/game";

type GameGalleryProps = {
  screenshots: GameScreenshot[];
};

export function GameGallery({ screenshots }: GameGalleryProps) {
  if (screenshots.length === 0) {
    return null;
  }

  return (
    <div className="game-gallery">
      {screenshots.map((screenshot) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={screenshot.imageUrl} alt="" key={screenshot.imageUrl} />
      ))}
    </div>
  );
}
