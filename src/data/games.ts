import catalog from "./games-catalog.json";
import { COVER_OVERRIDES } from "./cover-overrides";

export type Game = {
  id: string;
  name: string;
  url: string;
  cover?: string;
  description?: string;
  tags?: string[];
};

/** Genre chips and tile labels, in the order a player is most likely to scan them. */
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
  "Platformer",
  "Sandbox",
  "Physics",
  "Clicker",
  "Idle",
];

/**
 * Snapshot of the games hub catalogue. `npm run sync:games` refreshes
 * src/data/games-catalog.json before dev and build. Titles without a hub cover
 * use the designed typographic cover in Cover.tsx.
 */
const snapshot = catalog as unknown as Game[];

export const GAMES: Game[] = snapshot.map((game) => {
  const override = COVER_OVERRIDES[game.id];
  return override ? { ...game, cover: override } : game;
});

export const GAME_COUNT = GAMES.length;

const normalize = (value: string) => value.trim().toLowerCase();

export function hasGenre(game: Game, genre: string) {
  return (game.tags ?? []).some((tag) => normalize(tag) === normalize(genre));
}

export const GENRES = GENRE_ORDER.map((name) => ({
  name,
  count: GAMES.filter((game) => hasGenre(game, name)).length,
})).filter((genre) => genre.count > 0);

/** The shelves on the home page, in browsing order. */
const SHELF_ORDER = [
  "Action",
  "Puzzle",
  "Arcade",
  "Racing",
  "Shooting",
  "Sports",
  "Adventure",
  "2 Player",
  "Strategy",
  "Casual",
  "Driving",
  "Multiplayer",
];

export type Shelf = {
  name: string;
  count: number;
  games: Game[];
};

export const SHELVES: Shelf[] = SHELF_ORDER.map((name) => {
  const all = GAMES.filter((game) => hasGenre(game, name));
  return {
    name,
    count: all.length,
    // Shelves are a cover-first browse surface; full lists still include every title.
    games: all.filter((game) => game.cover).slice(0, 18),
  };
}).filter((shelf) => shelf.games.length >= 8);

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
