import { Link } from "react-router-dom";
import { gameMeta, gameSlug, type Game } from "../data/games";
import { Cover } from "./Cover";

export function GameCard({ game }: { game: Game }) {
  const meta = gameMeta(game);

  return (
    <Link
      className="game-card"
      to={`/game/${gameSlug(game)}`}
      title={`${game.name} — game page`}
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
      <span className="sr-only">Opens the game page.</span>
    </Link>
  );
}
