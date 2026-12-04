import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Cover } from "../components/Cover";
import { Footer } from "../components/Footer";
import { GameCard } from "../components/GameCard";
import { Header } from "../components/Header";
import { formatCount, GAMES, GAME_COUNT, GENRES } from "../data/games";
import { SITE } from "../data/site";
import { searchGames } from "../lib/search";
import { useSeo } from "../lib/seo";

const FIRST_BATCH = 72;
const NEXT_BATCH = 48;

export default function Library() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const genre = params.get("tag") ?? "";

  const inputRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const [visible, setVisible] = useState(FIRST_BATCH);

  useSeo({
    title: `Unblocked games, one tab away — ${SITE.name}`,
    description: SITE.description,
    path: "/",
  });

  const results = useMemo(() => searchGames(GAMES, query, genre), [query, genre]);

  const setFilters = useCallback(
    (nextQuery: string, nextGenre: string) => {
      const next = new URLSearchParams();
      if (nextQuery) next.set("q", nextQuery);
      if (nextGenre) next.set("tag", nextGenre);
      setParams(next, { replace: true });
    },
    [setParams],
  );

  // A new filter starts the shelf from the top again.
  useEffect(() => {
    setVisible(FIRST_BATCH);
  }, [query, genre]);

  // Searching from deep in the grid jumps back to the start of the shelf.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const library = document.getElementById("games");
    if (library && library.getBoundingClientRect().top < 0) {
      library.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [query, genre]);

  // The next batch loads as the end of the grid comes into view.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || visible >= results.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible((current) => Math.min(current + NEXT_BATCH, results.length));
        }
      },
      { rootMargin: "600px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, results.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        Boolean(target) &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(target!.tagName) || Boolean(target!.isContentEditable));

      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }

      if (event.key === "Escape" && target === inputRef.current) {
        if (query) setFilters("", genre);
        else inputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [genre, query, setFilters]);

  const heroGames = useMemo(() => GAMES.filter((game) => game.cover).slice(0, 3), []);
  const shown = results.slice(0, visible);

  const countLabel = useMemo(() => {
    const games = `${formatCount(results.length)} ${results.length === 1 ? "game" : "games"}`;
    const trimmed = query.trim();
    if (trimmed) return `${games} for “${trimmed}”${genre ? ` in ${genre}` : ""}`;
    if (genre) return `${games} in ${genre}`;
    return games;
  }, [genre, query, results.length]);

  function shuffle() {
    if (!results.length) return;
    const game = results[Math.floor(Math.random() * results.length)];
    window.open(game.url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <a className="skip" href="#games">
        Skip to games
      </a>

      <Header search={{ value: query, onChange: (value) => setFilters(value, genre), inputRef }} />

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <h1 id="hero-title">
                Unblocked games,{" "}
                <br />
                one tab away.
              </h1>
              <p className="hero-lead">
                A shelf of {formatCount(GAME_COUNT)} browser games. Search for the one you have in mind,
                or scroll the covers until something catches your eye.
              </p>
              <ul className="hero-facts">
                <li>Free to play</li>
                <li>No sign-in</li>
                <li>Nothing to install</li>
              </ul>
            </div>

            <div className="cover-fan" aria-hidden="true">
              {heroGames.map((game, index) => (
                <div className={`fan-card fan-${index}`} key={game.id}>
                  <Cover game={game} eager />
                </div>
              ))}
              <span className="fan-play">
                <svg viewBox="0 0 16 16" width="19" height="19" fill="currentColor">
                  <path
                    d="M5 3.2 12.4 8 5 12.8Z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          </div>
        </section>

        <section className="library" id="games" aria-labelledby="library-title">
          <div className="wrap">
            <h2 className="sr-only" id="library-title">
              Games library
            </h2>

            <div className="genre-rail" role="group" aria-label="Filter by genre">
              <button
                type="button"
                className="chip"
                aria-pressed={!genre}
                onClick={() => setFilters(query, "")}
              >
                All
                <span className="chip-count">{formatCount(GAME_COUNT)}</span>
              </button>

              {GENRES.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className="chip"
                  aria-pressed={genre === item.name}
                  onClick={() => setFilters(query, genre === item.name ? "" : item.name)}
                >
                  {item.name}
                  <span className="chip-count">{formatCount(item.count)}</span>
                </button>
              ))}
            </div>

            <div className="library-bar">
              <p className="library-count" role="status" aria-live="polite">
                {countLabel}
              </p>
              <button
                type="button"
                className="shuffle"
                onClick={shuffle}
                disabled={!results.length}
                title="Open a random game from these results"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 5h3l8 10h3M14 5h3v3M3 15h3l3.4-4.2M14 15h3v-3" />
                </svg>
                Shuffle
              </button>
            </div>

            {results.length ? (
              <>
                <div className="game-grid">
                  {shown.map((game) => (
                    <GameCard key={game.id} game={game} />
                  ))}
                </div>

                {visible < results.length ? (
                  <div className="more" ref={sentinelRef}>
                    <button
                      type="button"
                      className="more-button"
                      onClick={() =>
                        setVisible((current) => Math.min(current + NEXT_BATCH, results.length))
                      }
                    >
                      Show more games
                    </button>
                    <p aria-hidden="true">
                      {formatCount(visible)} of {formatCount(results.length)}
                    </p>
                  </div>
                ) : (
                  <p className="grid-end">
                    That&apos;s all {formatCount(results.length)}. Time to play one.
                  </p>
                )}
              </>
            ) : (
              <div className="empty">
                <h3>Nothing in the library matches that.</h3>
                <p>
                  {query.trim() ? `No covers for “${query.trim()}”. ` : ""}
                  Try fewer words, a different spelling, or clear the filters and keep scrolling.
                </p>
                <div className="empty-actions">
                  <button type="button" className="btn btn-primary" onClick={() => setFilters("", "")}>
                    Browse all {formatCount(GAME_COUNT)} games
                  </button>
                  {genre ? (
                    <button type="button" className="btn btn-ghost" onClick={() => setFilters(query, "")}>
                      Clear the {genre} filter
                    </button>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
