import { gameMeta, type Game } from "../data/games";
import { Cover } from "./Cover";

export function GameCard({ game }: { game: Game }) {
  const meta = gameMeta(game);

  return (
    <a
      className="game-card"
      href={game.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`Play ${game.name}`}
    >
      <span className="game-cover">
        <Cover game={game} />
        <span className="game-play" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor">
            <path d="M5 3.2 12.4 8 5 12.8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
      <span className="game-name">{game.name}</span>
      {meta ? <span className="game-meta">{meta}</span> : null}
      <span className="sr-only">Opens in a new tab.</span>
    </a>
  );
}
