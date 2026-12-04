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

/** Stable, readable URL segment for a game page. */
export function gameSlug(game: Game) {
  return game.id.replace(/^game-/, "");
}

const GAME_BY_SLUG = new Map(GAMES.map((game) => [gameSlug(game), game]));

export function findGame(slug: string) {
  return GAME_BY_SLUG.get(slug) ?? GAMES.find((game) => game.id === slug);
}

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

/** The first recognised genre, used for breadcrumbs and related games. */
export function primaryGenre(game: Game): string {
  return (
    GENRE_ORDER.find((genre) => hasGenre(game, genre)) ??
    game.tags?.[0] ??
    "Browser game"
  );
}

/** A readable description that does not stop in the middle of the last word. */
export function gameSummary(game: Game): string {
  const description = (game.description ?? "").trim().replace(/\s+/g, " ");
  if (!description) {
    return `${game.name} is a free browser game you can play instantly at mathclass.uk.`;
  }
  if (description.length >= 155) {
    return `${description.replace(/\s+\S*$/, "")}…`;
  }
  return /[.!?…]$/.test(description) ? description : `${description}.`;
}

/** Related titles share the most genres/tags, with covered games first. */
export function relatedGames(game: Game, limit = 8): Game[] {
  const tags = new Set((game.tags ?? []).map(normalize));
  const genre = primaryGenre(game);

  return GAMES.filter((candidate) => candidate.id !== game.id)
    .map((candidate) => {
      const shared = (candidate.tags ?? []).filter((tag) => tags.has(normalize(tag))).length;
      return {
        candidate,
        score:
          shared + (primaryGenre(candidate) === genre ? 2 : 0) + (candidate.cover ? 0.5 : 0),
      };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(Boolean(b.candidate.cover)) - Number(Boolean(a.candidate.cover)),
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export function formatCount(value: number) {
  return value.toLocaleString("en-GB");
}
