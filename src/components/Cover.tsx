import { useState } from "react";
import { gameMeta, type Game } from "../data/games";

const TONES = ["tone-0", "tone-1", "tone-2", "tone-3", "tone-4", "tone-5"];

function toneFor(id: string) {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  return TONES[hash % TONES.length];
}

type CoverProps = {
  game: Game;
  /** Above-the-fold covers skip lazy loading. */
  eager?: boolean;
};

/**
 * Covers live on the games hub, and the older titles have no cover file at all.
 * When an image is missing or cannot load, the tile becomes a full designed
 * cover with the game name instead of a bare set of initials.
 */
export function Cover({ game, eager = false }: CoverProps) {
  const [failed, setFailed] = useState(false);

  if (!game.cover || failed) {
    return (
      <span className={`cover-fallback ${toneFor(game.id)}`} aria-hidden="true">
        <span className="cover-art" />
        <svg
          className="cover-glyph"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2.5" y="7" width="19" height="11" rx="3" />
          <path d="M8 10.5v4M6 12.5h4M16.5 11.5h.01M18.5 13.5h.01" />
        </svg>
        <span className="cover-title">{game.name}</span>
        <span className="cover-tag">{gameMeta(game) || "Browser game"}</span>
      </span>
    );
  }

  return (
    <img
      src={game.cover}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
