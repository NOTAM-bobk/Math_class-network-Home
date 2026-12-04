import { hasGenre, type Game } from "../data/games";

const normalize = (value: string) => value.trim().toLowerCase();

/** Builds the searchable text once per game instead of once per keystroke. */
const haystacks = new WeakMap<Game, string>();

function haystack(game: Game) {
  let text = haystacks.get(game);
  if (text === undefined) {
    text = [game.name, ...(game.tags ?? []), game.description ?? ""].join(" ").toLowerCase();
    haystacks.set(game, text);
  }
  return text;
}

/**
 * Filters by genre and free text. Every word must appear somewhere; games whose
 * name matches best come first, then tag and description matches.
 */
export function searchGames(games: Game[], query: string, genre: string): Game[] {
  const pool = genre ? games.filter((game) => hasGenre(game, genre)) : games;
  const phrase = normalize(query);

  if (!phrase) return pool;

  const terms = phrase.split(/\s+/).filter(Boolean);
  const scored: { game: Game; score: number }[] = [];

  for (const game of pool) {
    const text = haystack(game);
    if (!terms.every((term) => text.includes(term))) continue;

    const name = game.name.toLowerCase();
    const tags = (game.tags ?? []).join(" ").toLowerCase();
    const description = (game.description ?? "").toLowerCase();

    let score = 0;
    if (name === phrase) score += 2000;
    else if (name.startsWith(phrase)) score += 700;
    else if (name.includes(phrase)) score += 350;

    for (const term of terms) {
      if (name.includes(term)) score += 120;
      if (tags.includes(term)) score += 25;
      if (description.includes(term)) score += 5;
    }

    scored.push({ game, score });
  }

  // Array.prototype.sort is stable, so ties keep the catalogue's own order.
  return scored.sort((a, b) => b.score - a.score).map(({ game }) => game);
}
