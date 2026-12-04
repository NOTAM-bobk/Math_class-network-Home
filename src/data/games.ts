import catalog from "./games-catalog.json";

export type Game = {
  id: string;
  name: string;
  url: string;
  cover?: string;
  description?: string;
  tags?: string[];
};

/** Genre chips, in the order a player is most likely to scan them. */
const GENRE_ORDER = [
  "Action",
  "Arcade",
  "Puzzle",
  "Racing",
  "Shooting",
  "Adventure",
  "Strategy",
  "Sports",
  "Multiplayer",
  "2 Player",
  "Driving",
  "Casual",
  "Physics",
  "Clicker",
  "Idle",
];

/**
 * Snapshot of the games hub catalogue. `npm run sync:games` refreshes
 * src/data/games-catalog.json before dev and build.
 */
export const GAMES: Game[] = catalog;

export const GAME_COUNT = GAMES.length;

const normalize = (value: string) => value.trim().toLowerCase();

export function hasGenre(game: Game, genre: string) {
  return (game.tags ?? []).some((tag) => normalize(tag) === normalize(genre));
}

export const GENRES = GENRE_ORDER.map((name) => ({
  name,
  count: GAMES.filter((game) => hasGenre(game, name)).length,
})).filter((genre) => genre.count > 0);

/** Two readable genre labels for a cover tile, without repeating them. */
export function gameMeta(game: Game): string {
  const tags = game.tags ?? [];
  const picks = GENRE_ORDER.filter((genre) =>
    tags.some((tag) => normalize(tag) === normalize(genre)),
  ).slice(0, 2);

  if (!picks.length) picks.push(...tags.slice(0, 2));
  return picks.join(" · ");
}

export function formatCount(value: number) {
  return value.toLocaleString("en-GB");
}
