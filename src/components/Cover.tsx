import { useState } from "react";
import type { Game } from "../data/games";

const TONES = ["tone-0", "tone-1", "tone-2", "tone-3", "tone-4", "tone-5"];

function initials(name: string) {
  const words = name
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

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
 * Covers live on the games hub, and a handful of catalogue paths are stale.
 * When an image cannot load, the tile falls back to a typographic cover so the
 * grid never shows a broken image. Both render as a single child of the tile.
 */
export function Cover({ game, eager = false }: CoverProps) {
  const [failed, setFailed] = useState(false);

  if (!game.cover || failed) {
    return (
      <span className={`cover-fallback ${toneFor(game.id)}`} aria-hidden="true">
        <i />
        <span>{initials(game.name)}</span>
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
